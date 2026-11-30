-- 004_fixes.sql
-- public_profiles must be readable only by logged-in users, not anonymous visitors.
revoke all on public_profiles from anon;
grant select on public_profiles to authenticated;