export const SUPABASE_CONFIG = {
  url: 'https://wkzdovciqykevwaqfjax.supabase.co',
  restEndpoint: 'https://wkzdovciqykevwaqfjax.supabase.co/rest/v1/',
  anonKey: 'sb_publishable_1QJTsjk9fJkoJhwtizzvfQ_4hoTkeBh',
  profilesTable: 'profiles',
  assessmentsTable: 'skill_assessments',
  roadmapsTable: 'saved_roadmaps'
};

export const SUPABASE_SQL_QUERY = `-- =====================================================================
-- SUPABASE DATABASE SCHEMA FOR SKILL GAP DETECTOR & ROADMAP ENGINE
-- Project: https://wkzdovciqykevwaqfjax.supabase.co
-- Tables: profiles, skill_assessments, saved_roadmaps
-- =====================================================================

-- 1. Create the PROFILES table (User metadata linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  target_role TEXT DEFAULT 'ai-ml-engineer',
  experience_level TEXT DEFAULT 'Mid-Level (3-5 yrs)',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- 2. Create the SKILL_ASSESSMENTS table (Persist user proficiency snapshots)
CREATE TABLE IF NOT EXISTS public.skill_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role_id TEXT NOT NULL,
  role_title TEXT NOT NULL,
  skills_data JSONB NOT NULL,
  readiness_score NUMERIC(5, 2) NOT NULL,
  critical_gaps_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- 3. Create the SAVED_ROADMAPS table (Persist personalized generated roadmaps)
CREATE TABLE IF NOT EXISTS public.saved_roadmaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  role_id TEXT NOT NULL,
  phases JSONB NOT NULL,
  completed_milestone_ids TEXT[] DEFAULT '{}'::TEXT[],
  estimated_total_weeks INTEGER DEFAULT 12,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- 4. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_roadmaps ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS Policies for Profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- 6. Create RLS Policies for Skill Assessments
DROP POLICY IF EXISTS "Users can manage their own assessments" ON public.skill_assessments;
CREATE POLICY "Users can manage their own assessments" 
ON public.skill_assessments FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 7. Create RLS Policies for Saved Roadmaps
DROP POLICY IF EXISTS "Users can manage their own roadmaps" ON public.saved_roadmaps;
CREATE POLICY "Users can manage their own roadmaps" 
ON public.saved_roadmaps FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 8. Auto-create Profile record upon new Auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. Auto-update updated_at timestamp helper
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::TEXT, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS touch_profiles_updated_at ON public.profiles;
CREATE TRIGGER touch_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS touch_roadmaps_updated_at ON public.saved_roadmaps;
CREATE TRIGGER touch_roadmaps_updated_at
  BEFORE UPDATE ON public.saved_roadmaps
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
`;
