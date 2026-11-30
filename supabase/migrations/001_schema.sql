-- =====================================================================
-- AgriConnect AI - 001_schema.sql
-- Core tables, indexes and new-user trigger.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- RLS policies and business functions come in 002 and 003.
-- =====================================================================

-- ---------- Enums ----------------------------------------------------
create type user_role       as enum ('farmer', 'buyer', 'admin');
create type kyc_status      as enum ('pending', 'verified', 'rejected');
create type listing_status  as enum ('open', 'sold', 'cancelled', 'expired');
create type bid_status      as enum ('active', 'accepted', 'rejected', 'outbid', 'cancelled');
create type txn_status      as enum ('pending', 'completed', 'cancelled', 'refunded');
create type wallet_txn_type as enum ('topup', 'hold', 'release', 'debit', 'refund');
create type payment_status  as enum ('pending', 'success', 'failed');
create type order_status    as enum ('placed', 'confirmed', 'shipped', 'delivered', 'cancelled');
create type redemption_status as enum ('active', 'used', 'expired');

-- ---------- Helper: updated_at trigger -------------------------------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- 1. profiles ---------------------------------------------
-- One row per user, linked to Supabase Auth (auth.users).
create table profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  role               user_role not null default 'farmer',
  full_name          text,
  phone              text,
  village            text,
  district           text,
  state              text,
  preferred_language text not null default 'en',   -- en, kn, hi, ta, te ...
  crops              text[] not null default '{}',  -- farmer: crops grown
  land_size_acres    numeric(10,2),                 -- farmer
  business_name      text,                          -- buyer
  kyc_status         kyc_status not null default 'pending',
  avatar_url         text,
  profile_completed  boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger trg_profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- ---------- 2. listings (crop marketplace) --------------------------
create table listings (
  id             uuid primary key default gen_random_uuid(),
  farmer_id      uuid not null references profiles(id) on delete cascade,
  crop_name      text not null,
  quantity       numeric(12,2) not null check (quantity > 0),
  unit           text not null default 'kg',
  quality        text,                               -- e.g. A / B / organic
  location       text,
  expected_price numeric(12,2) check (expected_price >= 0),
  min_price      numeric(12,2) not null check (min_price >= 0),
  description    text,
  image_url      text,
  status         listing_status not null default 'open',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index idx_listings_farmer on listings(farmer_id);
create index idx_listings_status on listings(status);
create index idx_listings_crop   on listings(crop_name);
create trigger trg_listings_updated before update on listings
  for each row execute function set_updated_at();

-- ---------- 3. bids --------------------------------------------------
create table bids (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  buyer_id   uuid not null references profiles(id) on delete cascade,
  amount     numeric(12,2) not null check (amount > 0),   -- total bid amount
  status     bid_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_bids_listing on bids(listing_id, amount desc);
create index idx_bids_buyer   on bids(buyer_id);
create trigger trg_bids_updated before update on bids
  for each row execute function set_updated_at();

-- ---------- 4. transactions (accepted deals) -------------------------
create table transactions (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references listings(id),
  bid_id       uuid not null unique references bids(id),  -- one deal per bid
  farmer_id    uuid not null references profiles(id),
  buyer_id     uuid not null references profiles(id),
  amount       numeric(12,2) not null check (amount > 0),
  platform_fee numeric(12,2) not null default 0 check (platform_fee >= 0),
  status       txn_status not null default 'pending',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_txn_farmer on transactions(farmer_id);
create index idx_txn_buyer  on transactions(buyer_id);
create trigger trg_txn_updated before update on transactions
  for each row execute function set_updated_at();

-- ---------- 5. wallets (buyer prepaid wallet) ------------------------
-- balance        = total money in wallet
-- locked_balance = part of balance held for active bids
-- available      = balance - locked_balance
create table wallets (
  user_id        uuid primary key references profiles(id) on delete cascade,
  balance        numeric(14,2) not null default 0 check (balance >= 0),
  locked_balance numeric(14,2) not null default 0 check (locked_balance >= 0),
  updated_at     timestamptz not null default now(),
  check (locked_balance <= balance)
);
create trigger trg_wallets_updated before update on wallets
  for each row execute function set_updated_at();

-- ---------- 6. wallet_transactions (ledger, never edited) ------------
create table wallet_transactions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references wallets(user_id) on delete cascade,
  type           wallet_txn_type not null,
  amount         numeric(14,2) not null check (amount > 0),
  status         payment_status not null default 'success',
  reference_type text,            -- 'bid', 'transaction', 'order', 'topup', 'refund'
  reference_id   text,            -- id of the related row or gateway payment id
  note           text,
  balance_after  numeric(14,2),
  created_at     timestamptz not null default now()
);
create index idx_wtxn_user on wallet_transactions(user_id, created_at desc);
-- Same gateway payment can never be credited twice
create unique index uq_wtxn_topup_ref
  on wallet_transactions(reference_id)
  where type = 'topup' and reference_id is not null;

-- ---------- 7. rewards -----------------------------------------------
create table reward_rules (
  event_type  text primary key,   -- 'registration', 'profile_completed', ...
  points      integer not null check (points >= 0),
  description text,
  active      boolean not null default true
);

create table reward_accounts (
  user_id       uuid primary key references profiles(id) on delete cascade,
  balance       integer not null default 0 check (balance >= 0),
  total_earned  integer not null default 0,
  updated_at    timestamptz not null default now()
);

create table points_ledger (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  points       integer not null,             -- positive = earned, negative = redeemed
  event_type   text not null,
  reference_id text not null default '',     -- listing id, transaction id, ...
  note         text,
  created_at   timestamptz not null default now(),
  -- Prevents awarding the same event for the same thing twice
  unique (user_id, event_type, reference_id)
);
create index idx_points_user on points_ledger(user_id, created_at desc);

create table reward_redemptions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references profiles(id) on delete cascade,
  points_used      integer not null check (points_used > 0),
  reward_type      text not null,             -- 'equipment_discount', 'fee_waiver'
  discount_percent numeric(5,2),
  code             text not null unique,
  status           redemption_status not null default 'active',
  expires_at       timestamptz,
  created_at       timestamptz not null default now()
);
create index idx_redemptions_user on reward_redemptions(user_id);

-- ---------- 8. equipment marketplace --------------------------------
create table equipment (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  category         text not null,             -- seeds, fertilizer, tools, machinery
  description      text,
  price            numeric(12,2) not null check (price >= 0),
  discount_percent numeric(5,2) not null default 0 check (discount_percent between 0 and 100),
  sponsor          text,                      -- company-sponsored offer
  stock            integer not null default 0 check (stock >= 0),
  image_url        text,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);
create index idx_equipment_category on equipment(category);

create table orders (
  id           uuid primary key default gen_random_uuid(),
  buyer_id     uuid not null references profiles(id),
  equipment_id uuid not null references equipment(id),
  quantity     integer not null check (quantity > 0),
  unit_price   numeric(12,2) not null,
  total_amount numeric(12,2) not null,
  redemption_id uuid references reward_redemptions(id),
  status       order_status not null default 'placed',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_orders_buyer on orders(buyer_id);
create trigger trg_orders_updated before update on orders
  for each row execute function set_updated_at();

-- ---------- 9. notifications ----------------------------------------
create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  type       text not null,       -- 'bid_received', 'low_balance', 'payment', ...
  title      text not null,
  message    text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_notif_user on notifications(user_id, is_read, created_at desc);

-- ---------- 10. Auto-create profile, wallet, reward account ---------
-- Runs when someone signs up through Supabase Auth.
-- Role comes from signup metadata, but 'admin' can never be self-assigned.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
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
    new.id,
    chosen_role,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en')
  );

  insert into reward_accounts (user_id) values (new.id);

  if chosen_role = 'buyer' then
    insert into wallets (user_id) values (new.id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- 11. Default reward rules --------------------------------
insert into reward_rules (event_type, points, description) values
  ('registration',        50, 'Welcome bonus for registering'),
  ('profile_completed',   100, 'Completed full farmer profile'),
  ('crop_listed',         20, 'Listed a crop for sale'),
  ('transaction_completed', 200, 'Completed a sale to a buyer');