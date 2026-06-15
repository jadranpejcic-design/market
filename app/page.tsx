import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CATEGORIES } from '@/lib/types'
import ListingCard from '@/components/listings/ListingCard'
import MainLayout from '@/components/layout/MainLayout'
import { Search, ArrowRight, TrendingUp } from 'lucide-react'
import HomeSearch from './HomeSearch'

export const revalidate = 60

export default async function HomePage() {
  const supabase = createClient()

  const [{ data: featured }, { data: latest }, { data: stats }] = await Promise.all([
    supabase
      .from('listings')
      .select('*, profiles(id, name, avatar_url)')
      .eq('is_featured', true)
      .eq('is_sold', false)
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('listings')
      .select('*, profiles(id, name, avatar_url)')
      .eq('is_sold', false)
      .order('created_at', { ascending: false })
      .limit(8),
    supabase.from('listings').select('id', { count: 'exact', head: true }),
  ])

  const totalListings = stats?.length ?? 0

  return (
    <MainLayout>
      {/* Hero sekcija */}
      <section className="bg-ink-950 text-white relative overflow-hidden">
        {/* Dekorativni element */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full border border-gold-400" />
          <div className="absolute top-20 left-20 w-20 h-20 rounded-full border border-gold-400" />
          <div className="absolute bottom-10 right-20 w-60 h-60 rounded-full border border-gold-400" />
          <div className="absolute -bottom-10 right-40 w-32 h-32 rounded-full border border-gold-400" />
        </div>

        <div className="max-w-4xl mx-auto px-4 py-16 md:py-24 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-gold-300 mb-6">
            <TrendingUp className="w-4 h-4" />
            {totalListings > 0 ? `${totalListings}+ aktivnih oglasa` : 'Premium marketplace'}
          </div>

          <h1 className="font-serif text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
            Retke stvari pronalaze<br />
            <span className="text-gold-400">nove vlasnike</span>
          </h1>

          <p className="text-ink-300 text-lg mb-10 max-w-xl mx-auto">
            Premium marketplace za knjige, stripove, satove, antikvitete i kolekcionarske predmete u Srbiji.
          </p>

          <HomeSearch />

          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm text-ink-400">
            <span>Popularne pretrage:</span>
            {['Alan Ford', 'Longines', 'prva izdanja', 'ikone', 'novčići'].map(term => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="text-ink-300 hover:text-gold-400 transition-colors underline-offset-2 hover:underline"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Kategorije */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Kategorije</h2>
          <Link href="/search" className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center gap-1">
            Svi oglasi <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.value}
              href={`/search?category=${cat.value}`}
              className="group flex flex-col items-center justify-center p-4 rounded-xl border border-ink-100 bg-white hover:border-gold-300 hover:bg-gold-50/30 transition-all duration-200 text-center gap-2"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                {cat.emoji}
              </span>
              <span className="text-sm font-medium text-ink-700 group-hover:text-gold-700">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Istaknuti oglasi */}
      {featured && featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">⭐ Istaknuti oglasi</h2>
            <Link href="/search?featured=true" className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center gap-1">
              Prikaži sve <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {featured.map((listing: any) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* Najnoviji oglasi */}
      {latest && latest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Najnoviji oglasi</h2>
            <Link href="/search" className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center gap-1">
              Prikaži sve <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {latest.map((listing: any) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* CTA baner */}
      <section className="bg-ink-50 border-t border-b border-ink-100">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-ink-950 mb-3">
            Imate nešto vredno za prodaju?
          </h2>
          <p className="text-ink-500 mb-6">
            Postavljanje oglasa je besplatno. Dođite do pravih kupaca koji cene retke predmete.
          </p>
          <Link href="/listings/new" className="btn-primary text-base px-8 py-3">
            Postavi oglas besplatno
          </Link>
        </div>
      </section>
    </MainLayout>
  )
}
