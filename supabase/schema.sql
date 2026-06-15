-- ============================================
-- MARKET - Supabase Schema Setup
-- Pokreni ovaj SQL u Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABELA: profiles (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  email TEXT,
  avatar_url TEXT,
  phone TEXT,
  location TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS za profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profili su vidljivi svima" ON public.profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Korisnik može da menja svoj profil" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Korisnik može da kreira svoj profil" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Automatski kreiraj profil kada se korisnik registruje
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- TABELA: listings
-- ============================================
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('knjige', 'stripovi', 'satovi', 'antikviteti', 'kolekcionarstvo', 'starine')),
  location TEXT,
  images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT FALSE,
  is_sold BOOLEAN DEFAULT FALSE,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS za listings
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Oglasi su vidljivi svima" ON public.listings
  FOR SELECT USING (TRUE);

CREATE POLICY "Korisnik može da kreira oglas" ON public.listings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Korisnik može da menja svoj oglas" ON public.listings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Korisnik može da briše svoj oglas" ON public.listings
  FOR DELETE USING (auth.uid() = user_id);

-- Admin može sve
CREATE POLICY "Admin može sve sa oglasima" ON public.listings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE)
  );

-- ============================================
-- TABELA: messages
-- ============================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  from_user UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  to_user UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS za messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Korisnik vidi svoje poruke" ON public.messages
  FOR SELECT USING (auth.uid() = from_user OR auth.uid() = to_user);

CREATE POLICY "Korisnik može da pošalje poruku" ON public.messages
  FOR INSERT WITH CHECK (auth.uid() = from_user);

CREATE POLICY "Korisnik može da označi poruku kao pročitanu" ON public.messages
  FOR UPDATE USING (auth.uid() = to_user);

-- ============================================
-- INDEKSI za performanse
-- ============================================
CREATE INDEX IF NOT EXISTS listings_category_idx ON public.listings(category);
CREATE INDEX IF NOT EXISTS listings_user_id_idx ON public.listings(user_id);
CREATE INDEX IF NOT EXISTS listings_created_at_idx ON public.listings(created_at DESC);
CREATE INDEX IF NOT EXISTS listings_price_idx ON public.listings(price);
CREATE INDEX IF NOT EXISTS listings_is_featured_idx ON public.listings(is_featured);
CREATE INDEX IF NOT EXISTS messages_from_user_idx ON public.messages(from_user);
CREATE INDEX IF NOT EXISTS messages_to_user_idx ON public.messages(to_user);
CREATE INDEX IF NOT EXISTS messages_listing_id_idx ON public.messages(listing_id);

-- ============================================
-- STORAGE BUCKET za slike
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listings',
  'listings',
  TRUE,
  5242880,  -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  TRUE,
  2097152,  -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Storage politike
CREATE POLICY "Slike su javne" ON storage.objects
  FOR SELECT USING (bucket_id IN ('listings', 'avatars'));

CREATE POLICY "Korisnik može da upload slike" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    bucket_id IN ('listings', 'avatars')
  );

CREATE POLICY "Korisnik može da briše svoje slike" ON storage.objects
  FOR DELETE USING (
    auth.uid() IS NOT NULL AND
    bucket_id IN ('listings', 'avatars')
  );

-- ============================================
-- SEED PODACI za testiranje
-- ============================================
-- Napomena: Ovi podaci zahtevaju da postoji bar jedan korisnik.
-- Nakon registracije, pokreni seed.sql odvojeno.
