-- =====================================================================
-- AgriConnect AI - 003_functions.sql
-- Business logic: wallet, bids, rewards, orders, admin.
-- Every money/points change happens here, inside one transaction.
-- Run once in Supabase: SQL Editor -> New snippet -> paste -> Run.
-- =====================================================================

-- ---------- Fix: no direct listing deletes ----------------------------
-- Deleting a listing would orphan held wallet funds. Use cancel_listing().
drop policy if exists listings_delete on listings;
revoke delete on listings from authenticated;

-- ---------- Internal helper: notifications ----------------------------
create or replace function _notify(p_user uuid, p_type text, p_title text, p_message text default null)
returns void
language sql security definer
set search_path = public
as $$
  insert into notifications (user_id, type, title, message)
  values (p_user, p_type, p_title, p_message);
$$;

-- ---------- Internal helper: the ONLY place wallet balances change ----
-- hold    : lock funds for a bid
-- release : unlock held funds
-- debit   : take money (from held funds if p_from_hold, else from available)
-- topup / refund : add money
-- Returns the available balance (balance - locked).
create or replace function _wallet_move(
  p_user uuid, p_type wallet_txn_type, p_amount numeric,
  p_ref_type text default null, p_ref_id text default null,
  p_note text default null, p_from_hold boolean default false
) returns numeric
language plpgsql security definer
set search_path = public
as $$
declare
  w wallets%rowtype;
begin
  if p_amount is null or p_amount <= 0 then
    raise exception 'Amount must be greater than zero';
  end if;

  select * into w from wallets where user_id = p_user for update;  -- row lock
  if not found then raise exception 'Wallet not found'; end if;

  if p_type in ('topup', 'refund') then
    w.balance := w.balance + p_amount;

  elsif p_type = 'hold' then
    if w.balance - w.locked_balance < p_amount then
      raise exception 'Insufficient wallet balance. Please add funds.';
    end if;
    w.locked_balance := w.locked_balance + p_amount;

  elsif p_type = 'release' then
    if w.locked_balance < p_amount then
      raise exception 'Release amount exceeds locked balance';
    end if;
    w.locked_balance := w.locked_balance - p_amount;

  elsif p_type = 'debit' then
    if p_from_hold then
      if w.locked_balance < p_amount then
        raise exception 'Debit amount exceeds locked balance';
      end if;
      w.locked_balance := w.locked_balance - p_amount;
    elsif w.balance - w.locked_balance < p_amount then
      raise exception 'Insufficient wallet balance';
    end if;
    w.balance := w.balance - p_amount;
  end if;

  update wallets
     set balance = w.balance, locked_balance = w.locked_balance
   where user_id = p_user;

  insert into wallet_transactions
    (user_id, type, amount, reference_type, reference_id, note, balance_after)
  values
    (p_user, p_type, p_amount, p_ref_type, p_ref_id, p_note, w.balance);

  return w.balance - w.locked_balance;
end;
$$;

-- ---------- Internal helper: award reward points ----------------------
-- Safe to call twice: the unique key (user, event, reference) blocks duplicates.
create or replace function award_points(p_user uuid, p_event text, p_ref text default '')
returns integer
language plpgsql security definer
set search_path = public
as $$
declare
  v_points integer;
  v_id uuid;
begin
  select points into v_points from reward_rules where event_type = p_event and active;
  if v_points is null or v_points = 0 then return 0; end if;

  insert into points_ledger (user_id, points, event_type, reference_id)
  values (p_user, v_points, p_event, coalesce(p_ref, ''))
  on conflict (user_id, event_type, reference_id) do nothing
  returning id into v_id;

  if v_id is null then return 0; end if;   -- already awarded

  update reward_accounts
     set balance = balance + v_points,
         total_earned = total_earned + v_points,
         updated_at = now()
   where user_id = p_user;

  return v_points;
end;
$$;

-- ---------- Signup: replaces the version from 001 --------------------
-- Same as before, plus the registration reward for farmers.
create or replace function handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  chosen_role user_role;
begin
  chosen_role := case
    when new.raw_user_meta_data->>'role' = 'buyer' then 'buyer'::user_role
    else 'farmer'::user_role
  end;

  insert into profiles (id, role, full_name, phone, preferred_language)
  values (
    new.id, chosen_role,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en')
  );

  insert into reward_accounts (user_id) values (new.id);

  if chosen_role = 'buyer' then
    insert into wallets (user_id) values (new.id);
  else
    perform award_points(new.id, 'registration', new.id::text);
  end if;

  return new;
end;
$$;

-- ---------- Rewards: profile completion -------------------------------
create or replace function trg_profile_completion_check()
returns trigger language plpgsql as $$
begin
  if new.role = 'farmer' and not new.profile_completed
     and coalesce(new.full_name, '') <> ''
     and coalesce(new.phone, '') <> ''
     and coalesce(new.district, '') <> ''
     and coalesce(array_length(new.crops, 1), 0) > 0 then
    new.profile_completed := true;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_completion
  before update on profiles
  for each row execute function trg_profile_completion_check();

create or replace function trg_profile_completed_award()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if new.profile_completed and not old.profile_completed then
    perform award_points(new.id, 'profile_completed', new.id::text);
  end if;
  return new;
end;
$$;

create trigger trg_profiles_completed_award
  after update on profiles
  for each row execute function trg_profile_completed_award();

-- ---------- Rewards: crop listed --------------------------------------
create or replace function trg_listing_created()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  perform award_points(new.farmer_id, 'crop_listed', new.id::text);
  return new;
end;
$$;

create trigger trg_listings_award
  after insert on listings
  for each row execute function trg_listing_created();

-- ---------- place_bid -------------------------------------------------
-- Buyer bids on an open listing. Bid must beat the current highest bid.
-- The bid amount is held in the buyer's wallet until the bid is
-- accepted, rejected, replaced or cancelled.
create or replace function place_bid(p_listing uuid, p_amount numeric)
returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_listing listings%rowtype;
  v_high    numeric;
  v_prev    bids%rowtype;
  v_bid     uuid;
  v_avail   numeric;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if my_role() is distinct from 'buyer' then
    raise exception 'Only buyers can place bids';
  end if;

  select * into v_listing from listings where id = p_listing for update;
  if not found or v_listing.status <> 'open' then
    raise exception 'This listing is not open for bidding';
  end if;
  if p_amount < v_listing.min_price then
    raise exception 'Bid is below the minimum price (%)', v_listing.min_price;
  end if;

  select coalesce(max(amount), 0) into v_high
    from bids where listing_id = p_listing and status = 'active';
  if p_amount <= v_high then
    raise exception 'Bid must be higher than the current highest bid (%)', v_high;
  end if;

  -- A buyer has one active bid per listing: a new bid replaces the old one
  select * into v_prev from bids
   where listing_id = p_listing and buyer_id = v_uid and status = 'active'
   for update;
  if found then
    update bids set status = 'cancelled' where id = v_prev.id;
    perform _wallet_move(v_uid, 'release', v_prev.amount, 'bid', v_prev.id::text,
                         'Replaced by a new bid');
  end if;

  insert into bids (listing_id, buyer_id, amount)
  values (p_listing, v_uid, p_amount)
  returning id into v_bid;

  v_avail := _wallet_move(v_uid, 'hold', p_amount, 'bid', v_bid::text,
                          'Funds held for bid');

  perform _notify(v_listing.farmer_id, 'bid_received', 'New bid received',
                  'A buyer bid Rs ' || p_amount || ' on your ' || v_listing.crop_name || '.');

  -- Low-balance warning (threshold: Rs 500)
  if v_avail < 500 then
    perform _notify(v_uid, 'low_balance', 'Low wallet balance',
                    'Your available balance is Rs ' || v_avail || '. Add funds to keep bidding.');
  end if;

  return v_bid;
end;
$$;

-- ---------- cancel_bid (buyer) ----------------------------------------
create or replace function cancel_bid(p_bid uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  b bids%rowtype;
begin
  select * into b from bids where id = p_bid and buyer_id = auth.uid() for update;
  if not found then raise exception 'Bid not found'; end if;
  if b.status <> 'active' then raise exception 'Only active bids can be cancelled'; end if;

  update bids set status = 'cancelled' where id = b.id;
  perform _wallet_move(b.buyer_id, 'release', b.amount, 'bid', b.id::text, 'Bid cancelled');
end;
$$;

-- ---------- accept_bid (farmer) ---------------------------------------
-- Pays from the buyer's held funds, records the transaction, marks the
-- listing sold, rejects and refunds the other bids, awards points.
create or replace function accept_bid(p_bid uuid)
returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_listing listings%rowtype;
  v_bid     bids%rowtype;
  v_txn     uuid;
  v_fee     numeric;
  r         bids%rowtype;
begin
  select l.* into v_listing
    from listings l join bids b on b.listing_id = l.id
   where b.id = p_bid
   for update of l;
  if not found then raise exception 'Bid not found'; end if;
  if v_listing.farmer_id <> v_uid then
    raise exception 'Only the listing owner can accept bids';
  end if;
  if v_listing.status <> 'open' then raise exception 'Listing is no longer open'; end if;

  select * into v_bid from bids where id = p_bid for update;
  if v_bid.status <> 'active' then raise exception 'This bid is no longer active'; end if;

  v_fee := round(v_bid.amount * 0.02, 2);   -- 2% platform fee

  perform _wallet_move(v_bid.buyer_id, 'debit', v_bid.amount, 'bid', v_bid.id::text,
                       'Payment for accepted bid', true);

  update bids set status = 'accepted' where id = v_bid.id;

  insert into transactions (listing_id, bid_id, farmer_id, buyer_id, amount, platform_fee, status)
  values (v_listing.id, v_bid.id, v_listing.farmer_id, v_bid.buyer_id,
          v_bid.amount, v_fee, 'completed')
  returning id into v_txn;

  update listings set status = 'sold' where id = v_listing.id;

  -- Reject all other active bids and release their held funds
  for r in
    select * from bids
     where listing_id = v_listing.id and status = 'active' and id <> v_bid.id
     for update
  loop
    update bids set status = 'rejected' where id = r.id;
    perform _wallet_move(r.buyer_id, 'release', r.amount, 'bid', r.id::text,
                         'Listing sold to another bidder');
    perform _notify(r.buyer_id, 'bid_rejected', 'Bid not selected',
                    'The ' || v_listing.crop_name || ' listing was sold to another buyer. Your funds were released.');
  end loop;

  perform award_points(v_listing.farmer_id, 'transaction_completed', v_txn::text);

  perform _notify(v_bid.buyer_id, 'bid_accepted', 'Bid accepted',
                  'Your bid of Rs ' || v_bid.amount || ' for ' || v_listing.crop_name || ' was accepted.');
  perform _notify(v_listing.farmer_id, 'sale_completed', 'Sale completed',
                  'You sold ' || v_listing.crop_name || ' for Rs ' || v_bid.amount || '.');

  return v_txn;
end;
$$;

-- ---------- reject_bid (farmer) ---------------------------------------
create or replace function reject_bid(p_bid uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  v_bid bids%rowtype;
begin
  select b.* into v_bid
    from bids b join listings l on l.id = b.listing_id
   where b.id = p_bid and l.farmer_id = auth.uid()
   for update of b;
  if not found then raise exception 'Bid not found'; end if;
  if v_bid.status <> 'active' then raise exception 'Only active bids can be rejected'; end if;

  update bids set status = 'rejected' where id = v_bid.id;
  perform _wallet_move(v_bid.buyer_id, 'release', v_bid.amount, 'bid', v_bid.id::text,
                       'Bid rejected by farmer');
  perform _notify(v_bid.buyer_id, 'bid_rejected', 'Bid rejected',
                  'The farmer rejected your bid. Your funds were released.');
end;
$$;

-- ---------- cancel_listing (farmer) -----------------------------------
create or replace function cancel_listing(p_listing uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  v_listing listings%rowtype;
  r bids%rowtype;
begin
  select * into v_listing from listings
   where id = p_listing and farmer_id = auth.uid() for update;
  if not found then raise exception 'Listing not found'; end if;
  if v_listing.status <> 'open' then raise exception 'Only open listings can be cancelled'; end if;

  for r in select * from bids where listing_id = p_listing and status = 'active' for update loop
    update bids set status = 'cancelled' where id = r.id;
    perform _wallet_move(r.buyer_id, 'release', r.amount, 'bid', r.id::text,
                         'Listing cancelled by farmer');
    perform _notify(r.buyer_id, 'bid_cancelled', 'Listing cancelled',
                    'The ' || v_listing.crop_name || ' listing was cancelled. Your funds were released.');
  end loop;

  update listings set status = 'cancelled' where id = p_listing;
end;
$$;

-- ---------- Wallet top-up (sandbox demo) ------------------------------
-- Simulated add-funds for the demo. No real money. For a real gateway,
-- the Python backend verifies the payment and calls wallet_credit_verified.
create or replace function wallet_demo_topup(p_amount numeric)
returns numeric
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if my_role() is distinct from 'buyer' then
    raise exception 'Only buyers have a wallet';
  end if;
  if p_amount < 1 or p_amount > 100000 then
    raise exception 'Amount must be between 1 and 100000';
  end if;

  perform _wallet_move(v_uid, 'topup', p_amount, 'topup',
                       'demo_' || gen_random_uuid()::text, 'Sandbox top-up (simulated)');
  perform _notify(v_uid, 'payment', 'Wallet topped up',
                  'Rs ' || p_amount || ' added to your wallet (sandbox).');

  return (select balance - locked_balance from wallets where user_id = v_uid);
end;
$$;

-- Backend-only: credit a gateway payment after verifying its signature.
-- A payment id can only be credited once (unique index from 001).
create or replace function wallet_credit_verified(p_user uuid, p_amount numeric, p_payment_id text)
returns numeric
language plpgsql security definer
set search_path = public
as $$
begin
  if p_payment_id is null or p_payment_id = '' then
    raise exception 'Payment id is required';
  end if;

  perform _wallet_move(p_user, 'topup', p_amount, 'topup', p_payment_id,
                       'Payment gateway top-up');
  perform _notify(p_user, 'payment', 'Wallet topped up',
                  'Rs ' || p_amount || ' added to your wallet.');

  return (select balance - locked_balance from wallets where user_id = p_user);
end;
$$;

-- ---------- Rewards: redeem points for a discount code ----------------
create or replace function redeem_points(p_points integer)
returns text
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  v_pct  numeric;
  v_code text;
  v_id   uuid := gen_random_uuid();
begin
  v_pct := case p_points when 100 then 5 when 250 then 10 when 500 then 15 else null end;
  if v_pct is null then
    raise exception 'Choose 100, 250 or 500 points';
  end if;

  update reward_accounts
     set balance = balance - p_points, updated_at = now()
   where user_id = v_uid and balance >= p_points;
  if not found then raise exception 'Not enough points'; end if;

  v_code := 'AGRI-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into reward_redemptions (id, user_id, points_used, reward_type, discount_percent, code, expires_at)
  values (v_id, v_uid, p_points, 'equipment_discount', v_pct, v_code, now() + interval '30 days');

  insert into points_ledger (user_id, points, event_type, reference_id, note)
  values (v_uid, -p_points, 'redemption', v_id::text,
          'Redeemed for ' || v_pct || '% equipment discount');

  return v_code;
end;
$$;

-- Check a discount code before ordering. Returns the discount percent.
create or replace function validate_discount_code(p_code text)
returns numeric
language plpgsql security definer
set search_path = public
as $$
declare
  v numeric;
begin
  select discount_percent into v
    from reward_redemptions
   where code = upper(trim(p_code)) and user_id = auth.uid()
     and status = 'active' and (expires_at is null or expires_at > now());
  if v is null then raise exception 'Invalid or expired discount code'; end if;
  return v;
end;
$$;

-- ---------- Equipment order (pay on delivery, optional discount) ------
create or replace function place_order(p_equipment uuid, p_quantity integer, p_code text default null)
returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  e      equipment%rowtype;
  r      reward_redemptions%rowtype;
  v_unit numeric;
  v_red  uuid;
  v_id   uuid;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Quantity must be at least 1'; end if;

  select * into e from equipment where id = p_equipment and active for update;
  if not found then raise exception 'Product not available'; end if;
  if e.stock < p_quantity then raise exception 'Only % in stock', e.stock; end if;

  v_unit := round(e.price * (1 - e.discount_percent / 100), 2);

  if p_code is not null and trim(p_code) <> '' then
    select * into r from reward_redemptions
     where code = upper(trim(p_code)) and user_id = v_uid and status = 'active'
       and (expires_at is null or expires_at > now())
     for update;
    if not found then raise exception 'Invalid or expired discount code'; end if;
    v_unit := round(v_unit * (1 - r.discount_percent / 100), 2);
    v_red := r.id;
    update reward_redemptions set status = 'used' where id = r.id;
  end if;

  update equipment set stock = stock - p_quantity where id = e.id;

  insert into orders (buyer_id, equipment_id, quantity, unit_price, total_amount, redemption_id)
  values (v_uid, e.id, p_quantity, v_unit, v_unit * p_quantity, v_red)
  returning id into v_id;

  return v_id;
end;
$$;

-- ---------- Admin functions -------------------------------------------
create or replace function admin_refund_transaction(p_txn uuid, p_reason text default null)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  t transactions%rowtype;
begin
  if not is_admin() then raise exception 'Admins only'; end if;

  select * into t from transactions where id = p_txn for update;
  if not found then raise exception 'Transaction not found'; end if;
  if t.status <> 'completed' then raise exception 'Only completed transactions can be refunded'; end if;

  update transactions set status = 'refunded' where id = t.id;
  perform _wallet_move(t.buyer_id, 'refund', t.amount, 'transaction', t.id::text,
                       coalesce(p_reason, 'Refund issued by admin'));

  perform _notify(t.buyer_id, 'refund', 'Refund issued',
                  'Rs ' || t.amount || ' was refunded to your wallet.');
  perform _notify(t.farmer_id, 'refund', 'Transaction refunded',
                  'A transaction of Rs ' || t.amount || ' was refunded by the admin.');
end;
$$;

create or replace function admin_set_kyc(p_user uuid, p_status kyc_status)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  update profiles set kyc_status = p_status where id = p_user;
end;
$$;

create or replace function admin_stats()
returns jsonb
language plpgsql security definer
set search_path = public
as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'farmers',                (select count(*) from profiles where role = 'farmer'),
    'buyers',                 (select count(*) from profiles where role = 'buyer'),
    'open_listings',          (select count(*) from listings where status = 'open'),
    'total_bids',             (select count(*) from bids),
    'completed_transactions', (select count(*) from transactions where status = 'completed'),
    'trade_volume',           (select coalesce(sum(amount), 0) from transactions where status = 'completed'),
    'platform_fees',          (select coalesce(sum(platform_fee), 0) from transactions where status = 'completed'),
    'wallet_balance_total',   (select coalesce(sum(balance), 0) from wallets),
    'refunds',                (select count(*) from transactions where status = 'refunded')
  );
end;
$$;

-- ---------- Permissions -----------------------------------------------
-- Lock down every function, then open only the ones the app may call.
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function
  is_admin(), my_role(),
  place_bid(uuid, numeric), cancel_bid(uuid),
  accept_bid(uuid), reject_bid(uuid), cancel_listing(uuid),
  wallet_demo_topup(numeric),
  redeem_points(integer), validate_discount_code(text),
  place_order(uuid, integer, text),
  admin_refund_transaction(uuid, text), admin_set_kyc(uuid, kyc_status), admin_stats()
to authenticated;

-- Backend (service role key) only
grant execute on function wallet_credit_verified(uuid, numeric, text) to service_role;