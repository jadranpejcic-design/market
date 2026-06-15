'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { CATEGORIES, SERBIAN_CITIES } from '@/lib/types'
import { SlidersHorizontal, X } from 'lucide-react'

interface SearchFiltersProps {
  searchParams: Record<string, string | undefined>
}

export default function SearchFilters({ searchParams }: SearchFiltersProps) {
  const router = useRouter()
  const [category, setCategory] = useState(searchParams.category || '')
  const [minPrice, setMinPrice] = useState(searchParams.minPrice || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.maxPrice || '')
  const [location, setLocation] = useState(searchParams.location || '')
  const [sort, setSort] = useState(searchParams.sort || 'newest')
  const [mobileOpen, setMobileOpen] = useState(false)

  const applyFilters = () => {
    const params = new URLSearchParams()
    if (searchParams.q) params.set('q', searchParams.q)
    if (category) params.set('category', category)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)
    if (location) params.set('location', location)
    if (sort && sort !== 'newest') params.set('sort', sort)
    router.push(`/search?${params.toString()}`)
    setMobileOpen(false)
  }

  const clearFilters = () => {
    setCategory('')
    setMinPrice('')
    setMaxPrice('')
    setLocation('')
    setSort('newest')
    const params = new URLSearchParams()
    if (searchParams.q) params.set('q', searchParams.q)
    router.push(`/search?${params.toString()}`)
  }

  const hasFilters = category || minPrice || maxPrice || location || (sort && sort !== 'newest')

  const FilterContent = () => (
    <div className="space-y-5">
      {/* Sortiranje */}
      <div>
        <label className="label">Sortiraj po</label>
        <select value={sort} onChange={e => setSort(e.target.value)} className="input text-sm">
          <option value="newest">Najnoviji</option>
          <option value="price_asc">Cena: od niže</option>
          <option value="price_desc">Cena: od više</option>
          <option value="oldest">Najstariji</option>
        </select>
      </div>

      {/* Kategorija */}
      <div>
        <label className="label">Kategorija</label>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-ink-50">
            <input
              type="radio"
              name="cat"
              value=""
              checked={category === ''}
              onChange={() => setCategory('')}
              className="accent-gold-500"
            />
            <span className="text-sm text-ink-700">Sve kategorije</span>
          </label>
          {CATEGORIES.map(cat => (
            <label key={cat.value} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-ink-50">
              <input
                type="radio"
                name="cat"
                value={cat.value}
                checked={category === cat.value}
                onChange={() => setCategory(cat.value)}
                className="accent-gold-500"
              />
              <span className="text-sm text-ink-700">{cat.emoji} {cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Cena */}
      <div>
        <label className="label">Cena (RSD)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
            className="input text-sm w-full"
            min="0"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            className="input text-sm w-full"
            min="0"
          />
        </div>
      </div>

      {/* Lokacija */}
      <div>
        <label className="label">Grad</label>
        <select value={location} onChange={e => setLocation(e.target.value)} className="input text-sm">
          <option value="">Svi gradovi</option>
          {SERBIAN_CITIES.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* Akcije */}
      <div className="space-y-2 pt-1">
        <button onClick={applyFilters} className="btn-primary w-full justify-center">
          Primeni filtere
        </button>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-ghost w-full justify-center text-ink-500">
            <X className="w-4 h-4" />
            Resetuj filtere
          </button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:block bg-white border border-ink-100 rounded-xl p-4 sticky top-20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-ink-900 text-sm flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Filteri
          </h3>
          {hasFilters && (
            <button onClick={clearFilters} className="text-xs text-gold-600 hover:text-gold-700">
              Resetuj
            </button>
          )}
        </div>
        <FilterContent />
      </div>

      {/* Mobile toggle */}
      <div className="md:hidden">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="btn-secondary w-full justify-center mb-4"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filteri {hasFilters && <span className="bg-gold-500 text-white text-xs px-1.5 py-0.5 rounded-full">•</span>}
        </button>

        {mobileOpen && (
          <div className="bg-white border border-ink-100 rounded-xl p-4 mb-4 animate-slide-up">
            <FilterContent />
          </div>
        )}
      </div>
    </>
  )
}
