import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Star, Eye } from 'lucide-react'
import type { Listing } from '@/lib/types'
import { formatPrice, formatDate, truncate } from '@/lib/utils'
import { CATEGORIES } from '@/lib/types'

interface ListingCardProps {
  listing: Listing
  compact?: boolean
}

export default function ListingCard({ listing, compact = false }: ListingCardProps) {
  const category = CATEGORIES.find(c => c.value === listing.category)
  const mainImage = listing.images?.[0]

  return (
    <Link href={`/listings/${listing.id}`}>
      <article className="card group cursor-pointer h-full flex flex-col">
        {/* Slika */}
        <div className={`relative bg-ink-50 overflow-hidden ${compact ? 'aspect-[4/3]' : 'aspect-[4/3]'}`}>
          {mainImage ? (
            <Image
              src={mainImage}
              alt={listing.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-4xl text-ink-200">
              {category?.emoji || '📦'}
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {listing.is_featured && (
              <span className="bg-gold-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                <Star className="w-3 h-3" /> Istaknuto
              </span>
            )}
            {listing.is_sold && (
              <span className="bg-ink-800 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
                Prodato
              </span>
            )}
          </div>

          {/* Kategorija badge */}
          <div className="absolute top-2 right-2">
            <span className="bg-white/90 backdrop-blur-sm text-ink-600 text-xs px-2 py-0.5 rounded-md font-medium">
              {category?.emoji} {category?.label}
            </span>
          </div>
        </div>

        {/* Sadržaj */}
        <div className="p-3 flex flex-col flex-1">
          <h3 className="font-medium text-ink-900 text-sm leading-snug group-hover:text-gold-600 transition-colors line-clamp-2 mb-1">
            {listing.title}
          </h3>

          {!compact && listing.description && (
            <p className="text-xs text-ink-500 line-clamp-2 mb-2 flex-1">
              {listing.description}
            </p>
          )}

          <div className="mt-auto">
            <p className="text-base font-bold text-ink-950 mb-1.5">
              {formatPrice(listing.price)}
            </p>

            <div className="flex items-center justify-between text-xs text-ink-400">
              <span className="flex items-center gap-1">
                {listing.location && (
                  <>
                    <MapPin className="w-3 h-3" />
                    {listing.location}
                  </>
                )}
              </span>
              <span className="flex items-center gap-1">
                {listing.views > 0 && (
                  <>
                    <Eye className="w-3 h-3" />
                    {listing.views}
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-ink-400 mt-1">{formatDate(listing.created_at)}</p>
          </div>
        </div>
      </article>
    </Link>
  )
}
