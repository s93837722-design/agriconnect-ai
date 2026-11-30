-- =====================================================================
-- AgriConnect AI - reset_demo.sql
-- Puts the DEMO DATA back to the state seed.sql created.
-- Keeps users, profiles and equipment. Run in Supabase:
-- SQL Editor -> New snippet -> paste -> Run.
-- Safe to run more than once. If any line fails, nothing is changed.
-- =====================================================================

begin;

-- ---------- 1. Clear everything the demo flow creates ----------------
delete from orders;
delete from reward_redemptions;
delete from transactions;
delete from bids;
delete from listings;
delete from notifications;
delete from wallet_transactions;

-- Keep only the registration and profile points; the rest is re-awarded below
delete from points_ledger
where event_type not in ('registration', 'profile_completed');

-- ---------- 2. Reset balances ----------------------------------------
update wallets set balance = 0, locked_balance = 0;

update reward_accounts set balance = 0, total_earned = 0;
update reward_accounts ra
set balance = s.pts, total_earned = s.pts
from (select user_id, sum(points) as pts from points_ledger group by user_id) s
where s.user_id = ra.user_id;

-- ---------- 3. Restore equipment stock -------------------------------
update equipment e
set stock = v.stock
from (values
  ('Hybrid Paddy Seeds (10 kg)',       120),
  ('NPK 19-19-19 Fertilizer (50 kg)',   80),
  ('Battery Knapsack Sprayer (16 L)',   35),
  ('Drip Irrigation Kit (1 acre)',      15),
  ('Hand Weeder Tool Set (3 pc)',      200),
  ('Mini Power Tiller (7 HP)',           6)
) as v(name, stock)
where e.name = v.name;

-- ---------- 4. Crop listings (same ids as the seed) ------------------
insert into listings (id, farmer_id, crop_name, quantity, unit, quality, location,
                      expected_price, min_price, description) values
  ('c1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111',
   'Paddy (Sona Masoori)', 1000, 'kg', 'Grade A', 'Anandapura, Shivamogga',
   24000, 20000, 'Freshly harvested, moisture below 14 percent. Demo listing.'),
  ('c2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111',
   'Maize', 800, 'kg', 'Grade B', 'Anandapura, Shivamogga',
   18500, 16000, 'Sun-dried yellow maize. Demo listing.'),
  ('c3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222',
   'Ragi (Finger Millet)', 600, 'kg', 'Grade A', 'Channagiri, Davanagere',
   21000, 18000, 'Clean, stone-free ragi. Demo listing.'),
  ('c4444444-4444-4444-4444-444444444444', 'a2222222-2222-2222-2222-222222222222',
   'Tomato', 300, 'kg', 'Grade A', 'Channagiri, Davanagere',
   7500, 6000, 'Fresh hybrid tomatoes, picked this week. Demo listing.');

-- ---------- 5. Wallet top-ups ----------------------------------------
select set_config('request.jwt.claim.sub', 'b1111111-1111-1111-1111-111111111111', true);
select wallet_demo_topup(100000);

select set_config('request.jwt.claim.sub', 'b2222222-2222-2222-2222-222222222222', true);
select wallet_demo_topup(80000);

select set_config('request.jwt.claim.sub', 'b3333333-3333-3333-3333-333333333333', true);
select wallet_demo_topup(100000);

-- ---------- 6. Bids ---------------------------------------------------
select set_config('request.jwt.claim.sub', 'b1111111-1111-1111-1111-111111111111', true);
select place_bid('c1111111-1111-1111-1111-111111111111', 21000);
select place_bid('c2222222-2222-2222-2222-222222222222', 17000);

select set_config('request.jwt.claim.sub', 'b2222222-2222-2222-2222-222222222222', true);
select place_bid('c1111111-1111-1111-1111-111111111111', 22500);
select place_bid('c3333333-3333-3333-3333-333333333333', 19500);

select set_config('request.jwt.claim.sub', 'b3333333-3333-3333-3333-333333333333', true);
select place_bid('c1111111-1111-1111-1111-111111111111', 23000);
select place_bid('c2222222-2222-2222-2222-222222222222', 18000);
select place_bid('c3333333-3333-3333-3333-333333333333', 20500);

-- ---------- 7. One completed sale (top maize bid) ---------------------
select set_config('request.jwt.claim.sub', 'a1111111-1111-1111-1111-111111111111', true);
select accept_bid((select id from bids
                    where listing_id = 'c2222222-2222-2222-2222-222222222222'
                      and status = 'active'
                    order by amount desc limit 1));

commit;

-- ---------- 8. Check (expected: 5, 3, 5, 1, 6, 580) -------------------
select
  (select count(*) from profiles)                                   as users,
  (select count(*) from listings where status = 'open')             as open_listings,
  (select count(*) from bids where status = 'active')               as active_bids,
  (select count(*) from transactions where status = 'completed')    as completed_sales,
  (select count(*) from equipment)                                  as equipment_items,
  (select sum(total_earned) from reward_accounts)                   as total_points_awarded;