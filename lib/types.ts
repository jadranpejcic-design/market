export type Category =
  | 'knjige'
  | 'stripovi'
  | 'satovi'
  | 'antikviteti'
  | 'kolekcionarstvo'
  | 'starine'

export interface Profile {
  id: string
  name: string | null
  email: string | null
  avatar_url: string | null
  phone: string | null
  location: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

export interface Listing {
  id: string
  user_id: string
  title: string
  description: string | null
  price: number
  category: Category
  location: string | null
  images: string[]
  is_featured: boolean
  is_sold: boolean
  views: number
  created_at: string
  updated_at: string
  profiles?: Profile
}

export interface Message {
  id: string
  from_user: string
  to_user: string
  listing_id: string | null
  message: string
  is_read: boolean
  created_at: string
  from_profile?: Profile
  to_profile?: Profile
  listing?: Listing
}

export const CATEGORIES: { value: Category; label: string; emoji: string; description: string }[] = [
  { value: 'knjige', label: 'Knjige', emoji: '📚', description: 'Stare i retke knjige, prva izdanja' },
  { value: 'stripovi', label: 'Stripovi', emoji: '🦸', description: 'Vintage stripovi i grafički romani' },
  { value: 'satovi', label: 'Satovi', emoji: '⌚', description: 'Antikni i vintage satovi' },
  { value: 'antikviteti', label: 'Antikviteti', emoji: '🏺', description: 'Stari predmeti i umetnost' },
  { value: 'kolekcionarstvo', label: 'Kolekcionarstvo', emoji: '🪙', description: 'Marke, novčići, karte...' },
  { value: 'starine', label: 'Starine', emoji: '🗿', description: 'Ikone, nakit, retke stvari' },
]

export const SERBIAN_CITIES = [
  'Beograd', 'Novi Sad', 'Niš', 'Kragujevac', 'Subotica',
  'Zrenjanin', 'Pančevo', 'Čačak', 'Novi Pazar', 'Kruševac',
  'Leskovac', 'Smederevo', 'Valjevo', 'Vranje', 'Šabac',
  'Požarevac', 'Zaječar', 'Pirot', 'Jagodina', 'Sombor',
]
