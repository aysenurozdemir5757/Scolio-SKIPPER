-- Password Reset for Demo Users
-- Run this in Supabase Dashboard SQL Editor to reset demo user passwords

-- This uses Supabase's admin function to update user passwords
-- Password will be set to: Demo123!

-- Reset demo1@vertebrai.com password
UPDATE auth.users
SET 
  encrypted_password = crypt('Demo123!', gen_salt('bf')),
  updated_at = now()
WHERE email = 'demo1@vertebrai.com';

-- Reset demo2@vertebrai.com password
UPDATE auth.users
SET 
  encrypted_password = crypt('Demo123!', gen_salt('bf')),
  updated_at = now()
WHERE email = 'demo2@vertebrai.com';

-- Reset demo3@vertebrai.com password
UPDATE auth.users
SET 
  encrypted_password = crypt('Demo123!', gen_salt('bf')),
  updated_at = now()
WHERE email = 'demo3@vertebrai.com';

-- Verify the update
SELECT 
  email,
  updated_at,
  email_confirmed_at IS NOT NULL as email_confirmed
FROM auth.users
WHERE email LIKE '%vertebrai.com'
ORDER BY email;
