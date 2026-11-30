-- =====================================================================
-- AgriConnect AI - 002_rls.sql
-- Row Level Security, table permissions and realtime.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- =====================================================================

-- ---------- Helper functions -----------------------------------------
create or replace function is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function my_role()
returns user_role
language sql stable security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

grant execute on function is_admin(), my_role() to authenticated;

-- ---------- Turn RLS on for every table -------------------------------
alter table profiles            enable row level security;
alter table listings            enable row level security;
alter table bids                enable row level security;
alter table transactions        enable row level security;
alter table wallets             enable row level security;
alter table wallet_transactions enable row level security;
alter table reward_rules        enable row level security;
alter table reward_accounts     enable row level security;
alter table points_ledger       enable row level security;
alter table reward_redemptions  enable row level security;
alter table equipment           enable row level security;
alter table orders              enable row level security;
alter table notifications       enable row level security;

-- ---------- Table permissions (start from zero, grant only needed) ----
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;

-- Profiles: users can edit only these columns. role and kyc_status
-- are NOT editable by users, so nobody can make themselves admin.
grant select on profiles to authenticated;
grant update (full_name, phone, village, district, state, preferred_language,
              crops, land_size_acres, business_name, avatar_url)
  on profiles to authenticated;

-- Listings: farmers create and edit details. Status changes go through
-- database functions (accept bid, cancel listing), added in 003.
grant select, insert, delete on listings to authenticated;
grant update (crop_name, quantity, unit, quality, location, expected_price,
              min_price, description, image_url)
  on listings to authenticated;

-- Read-only from the app. All writes happen through functions
-- (place bid, accept bid, wallet top-up, points, orders).
grant select on bids                to authenticated;
grant select on transactions        to authenticated;
grant select on wallets             to authenticated;
grant select on wallet_transactions to authenticated;
grant select on reward_accounts     to authenticated;
grant select on points_ledger       to authenticated;
grant select on reward_redemptions  to authenticated;
grant select on orders              to authenticated;

-- Admin-managed tables (policies below restrict writes to admins)
grant select, insert, update, delete on equipment    to authenticated;
grant select, insert, update, delete on reward_rules to authenticated;

-- Notifications: read, mark as read, delete own
grant select, delete on notifications to authenticated;
grant update (is_read) on notifications to authenticated;

-- ---------- Policies: profiles ---------------------------------------
create policy profiles_select on profiles
  for select to authenticated
  using (id = auth.uid() or is_admin());

create policy profiles_update_own on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Limited public view so users can see names of farmers/buyers
-- without exposing phone numbers or private details.
create or replace view public_profiles as
  select id, role, full_name, district, state, business_name, kyc_status, avatar_url
  from profiles;
grant select on public_profiles to authenticated;

-- ---------- Policies: listings ---------------------------------------
create policy listings_select on listings
  for select to authenticated
  using (true);

create policy listings_insert_farmer on listings
  for insert to authenticated
  with check (farmer_id = auth.uid() and my_role() = 'farmer' and status = 'open');

create policy listings_update_own on listings
  for update to authenticated
  using (farmer_id = auth.uid() and status = 'open')
  with check (farmer_id = auth.uid());

create policy listings_delete on listings
  for delete to authenticated
  using ((farmer_id = auth.uid() and status = 'open') or is_admin());

-- ---------- Policies: bids -------------------------------------------
-- Bids are visible to all logged-in users so live bidding (current
-- highest bid, bid history) works like a market. Inserts and status
-- changes happen only through functions.
create policy bids_select on bids
  for select to authenticated
  using (true);

-- ---------- Policies: transactions -----------------------------------
create policy transactions_select on transactions
  for select to authenticated
  using (farmer_id = auth.uid() or buyer_id = auth.uid() or is_admin());

-- ---------- Policies: wallet -----------------------------------------
create policy wallets_select on wallets
  for select to authenticated
  using (user_id = auth.uid() or is_admin());

create policy wallet_txn_select on wallet_transactions
  for select to authenticated
  using (user_id = auth.uid() or is_admin());

-- ---------- Policies: rewards ----------------------------------------
create policy reward_rules_select on reward_rules
  for select to authenticated
  using (true);

create policy reward_rules_admin_write on reward_rules
  for all to authenticated
  using (is_admin())
  with check (is_admin());

create policy reward_accounts_select on reward_accounts
  for select to authenticated
  using (user_id = auth.uid() or is_admin());

create policy points_ledger_select on points_ledger
  for select to authenticated
  using (user_id = auth.uid() or is_admin());

create policy redemptions_select on reward_redemptions
  for select to authenticated
  using (user_id = auth.uid() or is_admin());

-- ---------- Policies: equipment and orders ---------------------------
create policy equipment_select on equipment
  for select to authenticated
  using (active or is_admin());

create policy equipment_admin_insert on equipment
  for insert to authenticated
  with check (is_admin());

create policy equipment_admin_update on equipment
  for update to authenticated
  using (is_admin())
  with check (is_admin());

create policy equipment_admin_delete on equipment
  for delete to authenticated
  using (is_admin());

create policy orders_select on orders
  for select to authenticated
  using (buyer_id = auth.uid() or is_admin());

-- ---------- Policies: notifications ----------------------------------
create policy notifications_select on notifications
  for select to authenticated
  using (user_id = auth.uid());

create policy notifications_update on notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy notifications_delete on notifications
  for delete to authenticated
  using (user_id = auth.uid());

-- ---------- Realtime (live bidding and notifications) -----------------
alter publication supabase_realtime add table bids, listings, notifications;