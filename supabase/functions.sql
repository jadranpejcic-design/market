-- Dodaj ovo u Supabase SQL editor (odvojeno od schema.sql)
-- Funkcija za increment views bez race condition

CREATE OR REPLACE FUNCTION increment_views(listing_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.listings
  SET views = views + 1
  WHERE id = listing_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
