-- Seed data for VertebrAI application
-- This file creates demo users, exercises, physiotherapists, and sample data

-- Insert sample exercises
INSERT INTO exercises (id, title, description, video_url, image_url, category, duration) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Sırt Germe Egzersizi', 'Sırt kaslarınızı güçlendirmek ve esnekliği artırmak için tasarlanmış temel egzersiz', 'https://www.youtube.com/watch?v=example1', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b', 'Esneklik', 15),
  ('22222222-2222-2222-2222-222222222222', 'Omuz Rotasyonu', 'Omuz hareketliliğini artıran ve postürü düzelten egzersiz', 'https://www.youtube.com/watch?v=example2', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b', 'Kuvvet', 10),
  ('33333333-3333-3333-3333-333333333333', 'Yan Eğilme', 'Yan kas gruplarını güçlendiren ve omurga esnekliğini artıran egzersiz', 'https://www.youtube.com/watch?v=example3', 'https://images.unsplash.com/photo-1518611012118-696072aa579a', 'Esneklik', 12),
  ('44444444-4444-4444-4444-444444444444', 'Köprü Egzersizi', 'Core kaslarını ve sırt kaslarını güçlendiren temel egzersiz', 'https://www.youtube.com/watch?v=example4', 'https://images.unsplash.com/photo-1599058917212-d750089bc07e', 'Kuvvet', 20),
  ('55555555-5555-5555-5555-555555555555', 'Kedi-İnek Pozu', 'Omurga esnekliğini artıran ve postürü düzelten yoga egzersizi', 'https://www.youtube.com/watch?v=example5', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b', 'Esneklik', 8);

-- Insert sample physiotherapists
INSERT INTO physiotherapists (id, full_name, specialization, experience_years, about) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Dr. Ayşe Yılmaz', 'Skolyoz Tedavisi', 12, 'Skolyoz tedavisinde uzmanlaşmış, 12 yıllık deneyime sahip fizyoterapist. Manuel terapi ve egzersiz programları konusunda sertifikalı.'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Dr. Mehmet Kaya', 'Ortopedik Rehabilitasyon', 8, 'Ortopedik rehabilitasyon ve spor yaralanmaları konusunda uzman. Skolyoz hastalarıyla çalışma deneyimi.'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Dr. Zeynep Demir', 'Pediatrik Fizyoterapi', 15, 'Çocuk ve genç hastalarda skolyoz tedavisi konusunda uzman. Schroth metodu sertifikalı.'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Dr. Can Öztürk', 'Manuel Terapi', 10, 'Manuel terapi ve postür düzeltme konusunda uzman. Skolyoz ve kifoz tedavisinde deneyimli.');

-- Note: Demo user profiles will be created after user authentication
-- The following is a template for creating demo users via Supabase Dashboard or Auth API

/*
Demo Users to create via Supabase Auth Dashboard:

1. Demo User 1:
   Email: demo1@vertebrai.com
   Password: Demo123!
   After creation, insert profile:
   
   INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
   ('<user_id_from_auth>', 'Ahmet Yılmaz', '2005-03-15', 'ERKEK', 25.5, 'C_SKOLYOZ');

2. Demo User 2:
   Email: demo2@vertebrai.com
   Password: Demo123!
   After creation, insert profile:
   
   INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
   ('<user_id_from_auth>', 'Elif Kaya', '2008-07-22', 'KADIN', 18.3, 'S_SKOLYOZ');

3. Demo User 3:
   Email: demo3@vertebrai.com
   Password: Demo123!
   After creation, insert profile:
   
   INSERT INTO profiles (id, full_name, birth_date, gender, cobb_angle, scoliosis_type) VALUES
   ('<user_id_from_auth>', 'Zeynep Demir', '2010-11-08', 'KADIN', 32.7, 'TERS_S_SKOLYOZ');
*/

-- Insert sample daily exercises for demo purposes (will be linked to users after creation)
-- This is commented out as it requires actual user IDs from auth.users
/*
INSERT INTO daily_exercises (user_id, exercise_id, date, completed, duration, notes) VALUES
  ('<demo_user_1_id>', '11111111-1111-1111-1111-111111111111', CURRENT_DATE - INTERVAL '2 days', true, 15, 'Egzersiz tamamlandı, iyi hissettim'),
  ('<demo_user_1_id>', '22222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '1 day', true, 10, 'Omuz hareketliliği arttı'),
  ('<demo_user_1_id>', '33333333-3333-3333-3333-333333333333', CURRENT_DATE, false, 12, NULL);
*/
