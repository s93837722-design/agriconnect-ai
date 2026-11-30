-- =====================================================================
-- AgriConnect AI - seed.sql  (DEMO DATA ONLY - not real market data)
-- Run once in Supabase: SQL Editor -> New snippet -> paste -> Run.
-- All demo accounts use the password: Demo@1234
-- =====================================================================

-- ---------- 1. Demo users (profiles, wallets, reward accounts are
--               created automatically by the signup trigger) ----------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
  u.email, crypt('Demo@1234', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('role', u.urole, 'full_name', u.name,
                     'phone', u.phone, 'preferred_language', u.lang),
  now(), now(), '', '', '', ''
from (values
  ('a1111111-1111-1111-1111-111111111111'::uuid, 'ramesh.farmer@example.com',  'farmer', 'Ramesh Gowda',        '9845000001', 'kn'),
  ('a2222222-2222-2222-2222-222222222222'::uuid, 'lakshmi.farmer@example.com', 'farmer', 'Lakshmi Devi',        '9845000002', 'kn'),
  ('b1111111-1111-1111-1111-111111111111'::uuid, 'malnad.buyer@example.com',   'buyer',  'Suresh Kumar',        '9845000011', 'en'),
  ('b2222222-2222-2222-2222-222222222222'::uuid, 'sri.buyer@example.com',      'buyer',  'Anita Rao',           '9845000012', 'hi'),
  ('b3333333-3333-3333-3333-333333333333'::uuid, 'karnataka.buyer@example.com','buyer',  'Mohammed Irfan',      '9845000013', 'en')
) as u(id, email, urole, name, phone, lang);

insert into auth.identities (id, user_id, provider_id, identity_data, provider,
                             last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text,
       jsonb_build_object('sub', id::text, 'email', email),
       'email', now(), now(), now()
from auth.users
where email like '%@example.com';

-- ---------- 2. Profile details (completing the farmer profile
--               awards points automatically) -------------------------
update profiles set village = 'Anandapura', district = 'Shivamogga', state = 'Karnataka',
  crops = array['Paddy','Maize','Arecanut'], land_size_acres = 6.5
where id = 'a1111111-1111-1111-1111-111111111111';

update profiles set village = 'Channagiri', district = 'Davanagere', state = 'Karnataka',
  crops = array['Ragi','Tomato'], land_size_acres = 4
where id = 'a2222222-2222-2222-2222-222222222222';

update profiles set business_name = 'Malnad Agro Traders', district = 'Shivamogga',
  state = 'Karnataka', kyc_status = 'verified'
where id = 'b1111111-1111-1111-1111-111111111111';

update profiles set business_name = 'Sri Lakshmi Foods', district = 'Bengaluru Urban',
  state = 'Karnataka', kyc_status = 'verified'
where id = 'b2222222-2222-2222-2222-222222222222';

update profiles set business_name = 'Karnataka Grain Mills', district = 'Hubballi',
  state = 'Karnataka', kyc_status = 'pending'
where id = 'b3333333-3333-3333-3333-333333333333';

-- ---------- 3. Equipment marketplace ---------------------------------
insert into equipment (name, category, description, price, discount_percent, sponsor, stock) values
  ('Hybrid Paddy Seeds (10 kg)',  'seeds',      'High-yield, disease-resistant hybrid paddy seed',          1450,  10, 'GreenGrow Seeds Co.',   120),
  ('NPK 19-19-19 Fertilizer (50 kg)', 'fertilizer', 'Balanced water-soluble fertilizer for all crops',      2300,   5, 'AgriNutri Ltd.',         80),
  ('Battery Knapsack Sprayer (16 L)', 'tools',  'Rechargeable sprayer, 6-hour battery',                      4200,  15, 'FarmTech Tools',         35),
  ('Drip Irrigation Kit (1 acre)', 'machinery', 'Complete drip kit with filter, pipes and emitters',        18500,  12, 'AquaSave Irrigation',    15),
  ('Hand Weeder Tool Set (3 pc)', 'tools',      'Steel weeder set for small farms',                           650,   0, null,                    200),
  ('Mini Power Tiller (7 HP)',    'machinery',  'Diesel mini tiller for small and medium farms',            62000,   8, 'KisanPower Machines',     6);

-- ---------- 4. Crop listings (inserting a listing awards points) -----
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

-- ---------- 5. Wallet top-ups (sandbox) ------------------------------
-- The functions below use auth.uid(), so we set who is "logged in".
select set_config('request.jwt.claim.sub', 'b1111111-1111-1111-1111-111111111111', true);
select wallet_demo_topup(100000);

select set_config('request.jwt.claim.sub', 'b2222222-2222-2222-2222-222222222222', true);
select wallet_demo_topup(80000);

select set_config('request.jwt.claim.sub', 'b3333333-3333-3333-3333-333333333333', true);
select wallet_demo_topup(50000);

-- ---------- 6. Bids (each bid holds funds in the buyer's wallet) ------
-- Paddy: three buyers competing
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

-- ---------- 7. One completed sale: the farmer accepts the top maize bid
select set_config('request.jwt.claim.sub', 'a1111111-1111-1111-1111-111111111111', true);
select accept_bid((select id from bids
                    where listing_id = 'c2222222-2222-2222-2222-222222222222'
                      and status = 'active'
                    order by amount desc limit 1));

-- ---------- 8. Summary (shows in the Results panel) ------------------
select
  (select count(*) from profiles)                                   as users,
  (select count(*) from listings where status = 'open')             as open_listings,
  (select count(*) from bids where status = 'active')               as active_bids,
  (select count(*) from transactions where status = 'completed')    as completed_sales,
  (select count(*) from equipment)                                  as equipment_items,
  (select sum(total_earned) from reward_accounts)                   as total_points_awarded;