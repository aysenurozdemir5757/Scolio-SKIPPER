-- ============================================
-- STEP 2: Create Demo User Profiles
-- ============================================
-- Run this AFTER creating the 3 demo users via Authentication > Users
-- First, get the user IDs by running:
-- SELECT id, email FROM auth.users WHERE email LIKE '%vertebrai.com';
-- Then replace the UUIDs below with the actual user IDs
-- ============================================

-- Demo User 1: Ahmet Yılmaz (Male, C-type scoliosis)
INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
  ('<REPLACE_WITH_demo1_USER_ID>', 'Ahmet Yılmaz', '2005-03-15', 'ERKEK', 25.5, 'C_SKOLYOZ');

-- Demo User 2: Elif Kaya (Female, S-type scoliosis)
INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
  ('<REPLACE_WITH_demo2_USER_ID>', 'Elif Kaya', '2008-07-22', 'KADIN', 18.3, 'S_SKOLYOZ');

-- Demo User 3: Zeynep Demir (Female, Reverse S-type scoliosis)
INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
  ('<REPLACE_WITH_demo3_USER_ID>', 'Zeynep Demir', '2010-11-08', 'KADIN', 32.7, 'TERS_S_SKOLYOZ');

-- ============================================
-- OPTIONAL: Add sample daily exercises for demo user 1
-- ============================================
-- Replace <demo1_USER_ID> with actual user ID
-- ============================================

INSERT INTO daily_exercises (user_id, exercise_id, date, completed, duration, notes) VALUES
  ('<REPLACE_WITH_demo1_USER_ID>', '11111111-1111-1111-1111-111111111111', CURRENT_DATE - INTERVAL '2 days', true, 15, 'Egzersiz tamamlandı, iyi hissettim'),
  ('<REPLACE_WITH_demo1_USER_ID>', '22222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '1 day', true, 10, 'Omuz hareketliliği arttı'),
  ('<REPLACE_WITH_demo1_USER_ID>', '33333333-3333-3333-3333-333333333333', CURRENT_DATE, false, 12, NULL);
