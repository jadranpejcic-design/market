'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Edit2, Trash2, CheckCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface ListingActionsProps {
  listingId: string
  isSold: boolean
}

export default function ListingActions({ listingId, isSold }: ListingActionsProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const toggleSold = async () => {
    setLoading('sold')
    const { error } = await supabase
      .from('listings')
      .update({ is_sold: !isSold })
      .eq('id', listingId)

    if (error) {
      toast.error('Greška')
    } else {
      toast.success(isSold ? 'Oglas je ponovo aktivan' : 'Oglas označen kao prodat')
      router.refresh()
    }
    setLoading(null)
  }

  const deleteListing = async () => {
    if (!confirm('Sigurno želite da obrišete oglas?')) return

    setLoading('delete')
    const { error } = await supabase.from('listings').delete().eq('id', listingId)

    if (error) {
      toast.error('Greška pri brisanju')
      setLoading(null)
      return
    }

    toast.success('Oglas obrisan')
    router.push('/profile')
  }

  return (
    <div className="border border-gold-200 bg-gold-50/50 rounded-xl p-4 space-y-2">
      <p className="text-xs font-medium text-gold-700 uppercase tracking-wide mb-3">Vaš oglas</p>

      <Link href={`/listings/${listingId}/edit`} className="btn-secondary w-full justify-center">
        <Edit2 className="w-4 h-4" />
        Uredi oglas
      </Link>

      <button onClick={toggleSold} disabled={!!loading} className="btn-secondary w-full justify-center">
        {loading === 'sold' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
        {isSold ? 'Označi kao dostupno' : 'Označi kao prodato'}
      </button>

      <button onClick={deleteListing} disabled={!!loading} className="btn-danger w-full justify-center">
        {loading === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
        Obriši oglas
      </button>
    </div>
  )
}
