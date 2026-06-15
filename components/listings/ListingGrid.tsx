import ListingCard from './ListingCard'
import type { Listing } from '@/lib/types'

interface ListingGridProps {
  listings: Listing[]
  compact?: boolean
}

export default function ListingGrid({ listings, compact }: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="text-center py-16 text-ink-400">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-medium text-ink-600">Nema oglasa</p>
        <p className="text-sm mt-1">Pokušajte sa drugačijim filterima</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
      {listings.map(listing => (
        <ListingCard key={listing.id} listing={listing} compact={compact} />
      ))}
    </div>
  )
}
