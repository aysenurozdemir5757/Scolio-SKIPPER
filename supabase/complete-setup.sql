-- ============================================
-- VertebrAI Database Setup - Complete SQL
-- Run this entire script in Supabase Dashboard SQL Editor
-- ============================================

-- ============================================
-- PART 1: CREATE TABLES (Migration)
-- ============================================

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  full_name text NOT NULL,
  birth_date date NOT NULL,
  gender text NOT NULL CHECK (gender IN ('ERKEK', 'KADIN', 'DIGER')),
  cobb_angle numeric NOT NULL,
  scoliosis_type text NOT NULL CHECK (scoliosis_type IN ('C_SKOLYOZ', 'TERS_SKOLYOZ', 'S_SKOLYOZ', 'TERS_S_SKOLYOZ')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create exercises table
CREATE TABLE IF NOT EXISTS exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  video_url text NOT NULL,
  image_url text,
  category text NOT NULL,
  duration integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create daily_exercises table
CREATE TABLE IF NOT EXISTS daily_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),
  exercise_id uuid REFERENCES exercises(id),
  date date NOT NULL,
  completed boolean DEFAULT false,
  duration integer NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create physiotherapists table
CREATE TABLE IF NOT EXISTS physiotherapists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  specialization text NOT NULL,
  experience_years integer NOT NULL,
  about text,
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),
  physiotherapist_id uuid REFERENCES physiotherapists(id),
  date timestamptz NOT NULL,
  status text NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  receiver_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- PART 2: ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE physiotherapists ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PART 3: CREATE SECURITY POLICIES
-- ============================================

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Exercises policies
CREATE POLICY "Users can read all exercises"
  ON exercises FOR SELECT
  TO authenticated
  USING (true);

-- Daily exercises policies
CREATE POLICY "Users can manage own daily exercises"
  ON daily_exercises FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

-- Physiotherapists policies
CREATE POLICY "Users can read all physiotherapists"
  ON physiotherapists FOR SELECT
  TO authenticated
  USING (true);

-- Appointments policies
CREATE POLICY "Users can manage own appointments"
  ON appointments FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Users can manage own messages"
  ON messages FOR ALL
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- ============================================
-- PART 4: INSERT SEED DATA
-- ============================================

-- Insert sample exercises
INSERT INTO exercises (id, title, description, video_url, image_url, category, duration) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Sırt Germe Egzersizi', 'Sırt kaslarınızı güçlendirmek ve esnekliği artırmak için tasarlanmış temel egzersiz', 'https://www.youtube.com/watch?v=example1', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b', 'Esneklik', 15),
  ('22222222-2222-2222-2222-222222222222', 'Omuz Rotasyonu', 'Omuz hareketliliğini artıran ve postürü düzelten egzersiz', 'https://www.youtube.com/watch?v=example2', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b', 'Kuvvet', 10),
  ('33333333-3333-3333-3333-333333333333', 'Yan Eğilme', 'Yan kas gruplarını güçlendiren ve omurga esnekliğini artıran egzersiz', 'https://www.youtube.com/watch?v=example3', 'https://images.unsplash.com/photo-1518611012118-696072aa579a', 'Esneklik', 12),
  ('44444444-4444-4444-4444-444444444444', 'Köprü Egzersizi', 'Core kaslarını ve sırt kaslarını güçlendiren temel egzersiz', 'https://www.youtube.com/watch?v=example4', 'https://images.unsplash.com/photo-1599058917212-d750089bc07e', 'Kuvvet', 20),
  ('55555555-5555-5555-5555-555555555555', 'Kedi-İnek Pozu', 'Omurga esnekliğini artıran ve postürü düzelten yoga egzersizi', 'https://www.youtube.com/watch?v=example5', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b', 'Esneklik', 8)
ON CONFLICT (id) DO NOTHING;

-- Insert sample physiotherapists
INSERT INTO physiotherapists (id, full_name, specialization, experience_years, about) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Dr. Ayşe Yılmaz', 'Skolyoz Tedavisi', 12, 'Skolyoz tedavisinde uzmanlaşmış, 12 yıllık deneyime sahip fizyoterapist. Manuel terapi ve egzersiz programları konusunda sertifikalı.'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Dr. Mehmet Kaya', 'Ortopedik Rehabilitasyon', 8, 'Ortopedik rehabilitasyon ve spor yaralanmaları konusunda uzman. Skolyoz hastalarıyla çalışma deneyimi.'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Dr. Zeynep Demir', 'Pediatrik Fizyoterapi', 15, 'Çocuk ve genç hastalarda skolyoz tedavisi konusunda uzman. Schroth metodu sertifikalı.'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Dr. Can Öztürk', 'Manuel Terapi', 10, 'Manuel terapi ve postür düzeltme konusunda uzman. Skolyoz ve kifoz tedavisinde deneyimli.')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- Next steps:
-- 1. Go to Authentication > Users in Supabase Dashboard
-- 2. Create demo users with these credentials:
--    - demo1@vertebrai.com / Demo123!
--    - demo2@vertebrai.com / Demo123!
--    - demo3@vertebrai.com / Demo123!
-- 3. After creating users, run the SQL below to create their profiles
-- ============================================
