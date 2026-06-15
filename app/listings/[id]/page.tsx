import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import { notFound } from 'next/navigation'
import { CATEGORIES } from '@/lib/types'
import { formatPrice, formatDate, getInitials } from '@/lib/utils'
import { MapPin, Calendar, Eye, Tag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import ListingActions from './ListingActions'
import ImageGallery from './ImageGallery'
import ContactSeller from './ContactSeller'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data } = await supabase.from('listings').select('title, description').eq('id', params.id).single()
  if (!data) return { title: 'Oglas nije pronađen' }
  return {
    title: data.title,
    description: data.description?.slice(0, 160),
  }
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: listing }, { data: { user } }] = await Promise.all([
    supabase
      .from('listings')
      .select('*, profiles(id, name, avatar_url, email, created_at, location)')
      .eq('id', params.id)
      .single(),
    supabase.auth.getUser(),
  ])

  if (!listing) notFound()

  // Increment views
  await supabase.rpc('increment_views', { listing_id: params.id }).catch(() => {})

  const category = CATEGORIES.find(c => c.value === listing.category)
  const isOwner = user?.id === listing.user_id
  const seller = listing.profiles as any

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-ink-400 mb-5 flex items-center gap-1.5">
          <Link href="/" className="hover:text-gold-600">Početna</Link>
          <span>/</span>
          <Link href="/search" className="hover:text-gold-600">Oglasi</Link>
          <span>/</span>
          <Link href={`/search?category=${listing.category}`} className="hover:text-gold-600">
            {category?.label}
          </Link>
          <span>/</span>
          <span className="text-ink-600 truncate max-w-[200px]">{listing.title}</span>
        </nav>

        <div className="grid md:grid-cols-5 gap-6 md:gap-8">
          {/* Levo: slike */}
          <div className="md:col-span-3">
            <ImageGallery images={listing.images || []} title={listing.title} />
          </div>

          {/* Desno: detalji */}
          <div className="md:col-span-2 space-y-4">
            {/* Status badges */}
            <div className="flex flex-wrap gap-2">
              <span className="bg-ink-100 text-ink-600 text-xs px-2.5 py-1 rounded-full font-medium">
                {category?.emoji} {category?.label}
              </span>
              {listing.is_featured && (
                <span className="bg-gold-100 text-gold-700 text-xs px-2.5 py-1 rounded-full font-medium">
                  ⭐ Istaknuto
                </span>
              )}
              {listing.is_sold && (
                <span className="bg-red-100 text-red-600 text-xs px-2.5 py-1 rounded-full font-medium">
                  Prodato
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink-950 leading-tight">
              {listing.title}
            </h1>

            <p className="text-3xl font-bold text-ink-950">
              {formatPrice(listing.price)}
            </p>

            {/* Meta info */}
            <div className="space-y-2 text-sm text-ink-500">
              {listing.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-ink-400" />
                  {listing.location}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-ink-400" />
                {formatDate(listing.created_at)}
              </div>
              {listing.views > 0 && (
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-ink-400" />
                  {listing.views} pregleda
                </div>
              )}
            </div>

            {/* Owner akcije */}
            {isOwner ? (
              <ListingActions listingId={listing.id} isSold={listing.is_sold} />
            ) : (
              <ContactSeller
                sellerId={seller?.id}
                sellerName={seller?.name}
                listingId={listing.id}
                listingTitle={listing.title}
                currentUserId={user?.id}
              />
            )}

            {/* Prodavac */}
            <div className="border border-ink-100 rounded-xl p-4">
              <p className="text-xs font-medium text-ink-400 uppercase tracking-wide mb-3">Prodavac</p>
              <Link href={`/profile/${seller?.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                {seller?.avatar_url ? (
                  <Image src={seller.avatar_url} alt={seller.name || ''} width={40} height={40} className="w-10 h-10 rounded-full object-cover border border-ink-200" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-sm font-bold border border-gold-200">
                    {getInitials(seller?.name)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-ink-900 text-sm">{seller?.name || 'Korisnik'}</p>
                  {seller?.location && (
                    <p className="text-xs text-ink-500">{seller.location}</p>
                  )}
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Opis */}
        {listing.description && (
          <div className="mt-8 max-w-3xl">
            <h2 className="font-semibold text-ink-900 mb-3">Opis</h2>
            <div className="prose prose-sm max-w-none text-ink-600 leading-relaxed whitespace-pre-line">
              {listing.description}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
