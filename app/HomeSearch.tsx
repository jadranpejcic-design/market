'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export default function HomeSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    } else {
      router.push('/search')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl mx-auto">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži knjige, satove, antikvitete..."
          className="w-full pl-12 pr-4 py-3.5 text-ink-900 bg-white border-0 rounded-l-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 ring-inset"
          autoFocus={false}
        />
      </div>
      <button
        type="submit"
        className="bg-gold-500 hover:bg-gold-600 text-white px-6 py-3.5 rounded-r-xl font-medium text-sm transition-colors whitespace-nowrap"
      >
        Pretraži
      </button>
    </form>
  )
}
