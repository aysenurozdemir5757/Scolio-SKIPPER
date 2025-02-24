/*
  # Initial Schema for Scoliosis Tracking Application

  1. New Tables
    - profiles
      - User profile information including medical details
    - exercises
      - Exercise library with descriptions and video links
    - daily_exercises
      - Daily exercise tracking for users
    - physiotherapists
      - Physiotherapist profiles
    - appointments
      - Appointment scheduling between users and physiotherapists
    - messages
      - Communication between users and physiotherapists

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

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

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE physiotherapists ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create policies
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

CREATE POLICY "Users can read all exercises"
  ON exercises FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can manage own daily exercises"
  ON daily_exercises FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can read all physiotherapists"
  ON physiotherapists FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can manage own appointments"
  ON appointments FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own messages"
  ON messages FOR ALL
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);