-- ============================================
-- MARKET - Seed podaci za testiranje
-- VAŽNO: Zameni 'YOUR_USER_ID' sa pravim UUID-om
-- Nađi ga u Supabase > Authentication > Users
-- ============================================

-- Ubaci test oglas kao admin korisnik
-- Prvo updateuj profil da bude admin:
-- UPDATE public.profiles SET is_admin = TRUE WHERE id = 'YOUR_USER_ID';

INSERT INTO public.listings (user_id, title, description, price, category, location, images, is_featured) VALUES
(
  'YOUR_USER_ID',
  'Prva srpska enciklopedija - originalno izdanje 1925',
  'Izuzetno retko originalno izdanje prve srpske enciklopedije iz 1925. godine. Korice su u odličnom stanju za svoje godine, unutrašnjost kompletna. Idealno za kolekcionare i ljubitelje istorije.',
  45000,
  'knjige',
  'Beograd',
  ARRAY['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800'],
  TRUE
),
(
  'YOUR_USER_ID',
  'Alan Ford - kompletan set stripova 1-50',
  'Kompletan set Alan Ford stripova od broja 1 do 50. Originalna izdanja iz 70-ih godina. Stripovi su u veoma dobrom stanju, bez kidanja ili pisanja.',
  18000,
  'stripovi',
  'Novi Sad',
  ARRAY['https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=800'],
  TRUE
),
(
  'YOUR_USER_ID',
  'Longines sat - zlato 18k, 1960. godina',
  'Autentični Longines sat iz 1960. godine u kućištu od 18-karatnog zlata. Mehanizam radi savršeno, tek servisan. Dolazi sa originalnom kutijom i sertifikatom autentičnosti.',
  280000,
  'satovi',
  'Beograd',
  ARRAY['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800'],
  TRUE
),
(
  'YOUR_USER_ID',
  'Antikna vaza - Meissen porcelan, 19. vek',
  'Originalna Meissen porcelanska vaza iz kasnog 19. veka. Ručno oslikana, potpis majstora na dnu. Bez pukotina ili popravki. Visina 35cm.',
  95000,
  'antikviteti',
  'Beograd',
  ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800'],
  FALSE
),
(
  'YOUR_USER_ID',
  'Kolekcija Jugoslavenskih marki 1945-1991',
  'Kompletna kolekcija poštanskih marki SFRJ. Sve marke su u albumu, kataloški poređane. Procenjena vrednost po katalogu 35.000 dinara. Idealno za filatelijste.',
  22000,
  'kolekcionarstvo',
  'Niš',
  ARRAY['https://images.unsplash.com/photo-1621111848501-8d3634f82336?w=800'],
  FALSE
),
(
  'YOUR_USER_ID',
  'Stara srpska ikona - 18. vek, tempera na dasci',
  'Ikona Svete Bogorodice iz 18. veka. Tempera na hrastovoj dasci. Dimenzije 28x22cm. Sačuvana ornamentika, blago potamnela lakatura. Provenance dokumentacija priložena.',
  180000,
  'starine',
  'Kragujevac',
  ARRAY['https://images.unsplash.com/photo-1578321272176-b7bbc0679853?w=800'],
  TRUE
),
(
  'YOUR_USER_ID',
  'Ivo Andrić - Na Drini Ćuprija, prvo izdanje 1945',
  'Prvo izdanje kultivnog romana Ive Andrića iz 1945. godine. Korice blago oštećene, unutrašnjost kompletna i čitljiva. Raritet srpske književnosti.',
  35000,
  'knjige',
  'Beograd',
  ARRAY['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800'],
  FALSE
),
(
  'YOUR_USER_ID',
  'Omega Seamaster Vintage 1968',
  'Originalni Omega Seamaster iz 1968. godine. Čelično kućište, automatski mehanizam. Potpuno funkcionalan, radi savršeno. Bez box & papers.',
  85000,
  'satovi',
  'Novi Sad',
  ARRAY['https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800'],
  FALSE
),
(
  'YOUR_USER_ID',
  'Antikni mahagonski orman, Beč 1880.',
  'Impresivni bečki orman od mahagonija iz 1880. godine. Originalne metalne kvake i ključevi. Unutrašnjost kompletna. Dimenzije: V:210 Š:140 D:55cm. Transport u dogovoru.',
  150000,
  'antikviteti',
  'Subotica',
  ARRAY['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
  FALSE
),
(
  'YOUR_USER_ID',
  'Zagor - set od 200 stripova, odlično stanje',
  'Zagor stripovi - mešavina domaćih i inostranih izdanja. Ukupno 200 komada, svi u dobrom do odličnom stanju. Prodajem kao lot, ne odvojeno.',
  12000,
  'stripovi',
  'Zrenjanin',
  ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'],
  FALSE
);
