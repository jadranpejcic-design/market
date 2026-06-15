'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Trash2, Star, StarOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface AdminActionsProps {
  listingId: string
  isFeatured: boolean
}

export default function AdminActions({ listingId, isFeatured }: AdminActionsProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const toggleFeatured = async () => {
    setLoading('featured')
    await supabase.from('listings').update({ is_featured: !isFeatured }).eq('id', listingId)
    toast.success(isFeatured ? 'Skinuto sa istaknutih' : 'Postavljeno kao istaknuto')
    router.refresh()
    setLoading(null)
  }

  const deleteListing = async () => {
    if (!confirm('Obriši oglas?')) return
    setLoading('delete')
    await supabase.from('listings').delete().eq('id', listingId)
    toast.success('Oglas obrisan')
    router.refresh()
    setLoading(null)
  }

  return (
    <div className="flex items-center gap-1 shrink-0">
      <button onClick={toggleFeatured} disabled={!!loading} className={`p-1.5 rounded-lg transition-colors ${isFeatured ? 'text-gold-500 hover:bg-gold-50' : 'text-ink-400 hover:bg-ink-50'}`} title={isFeatured ? 'Ukloni iz istaknutih' : 'Postavi kao istaknuto'}>
        {loading === 'featured' ? <Loader2 className="w-4 h-4 animate-spin" /> : isFeatured ? <Star className="w-4 h-4 fill-current" /> : <Star className="w-4 h-4" />}
      </button>
      <button onClick={deleteListing} disabled={!!loading} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition-colors" title="Obriši oglas">
        {loading === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
      </button>
    </div>
  )
}
