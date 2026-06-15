import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import ListingGrid from '@/components/listings/ListingGrid'
import SearchFilters from './SearchFilters'
import { CATEGORIES } from '@/lib/types'

interface SearchPageProps {
  searchParams: {
    q?: string
    category?: string
    minPrice?: string
    maxPrice?: string
    location?: string
    sort?: string
    featured?: string
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const supabase = createClient()

  let query = supabase
    .from('listings')
    .select('*, profiles(id, name, avatar_url)')
    .eq('is_sold', false)

  // Filteri
  if (searchParams.q) {
    query = query.or(`title.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`)
  }

  if (searchParams.category) {
    query = query.eq('category', searchParams.category)
  }

  if (searchParams.minPrice) {
    query = query.gte('price', parseFloat(searchParams.minPrice))
  }

  if (searchParams.maxPrice) {
    query = query.lte('price', parseFloat(searchParams.maxPrice))
  }

  if (searchParams.location) {
    query = query.ilike('location', `%${searchParams.location}%`)
  }

  if (searchParams.featured === 'true') {
    query = query.eq('is_featured', true)
  }

  // Sortiranje
  switch (searchParams.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true })
      break
    case 'price_desc':
      query = query.order('price', { ascending: false })
      break
    case 'oldest':
      query = query.order('created_at', { ascending: true })
      break
    default:
      query = query.order('created_at', { ascending: false })
  }

  query = query.limit(48)

  const { data: listings, error } = await query

  const category = CATEGORIES.find(c => c.value === searchParams.category)
  const title = searchParams.q
    ? `"${searchParams.q}"`
    : category
    ? `${category.emoji} ${category.label}`
    : 'Svi oglasi'

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar filteri */}
          <aside className="md:w-60 shrink-0">
            <SearchFilters searchParams={searchParams} />
          </aside>

          {/* Rezultati */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h1 className="text-lg font-bold text-ink-900">{title}</h1>
                <p className="text-sm text-ink-500 mt-0.5">
                  {listings?.length ?? 0} oglasa
                </p>
              </div>
            </div>

            <ListingGrid listings={listings ?? []} />
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
