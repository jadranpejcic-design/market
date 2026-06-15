'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MessageSquare, Loader2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface ContactSellerProps {
  sellerId: string
  sellerName: string | null
  listingId: string
  listingTitle: string
  currentUserId?: string
}

export default function ContactSeller({ sellerId, sellerName, listingId, listingTitle, currentUserId }: ContactSellerProps) {
  const [message, setMessage] = useState(`Zdravo, zanima me vaš oglas: "${listingTitle}"`)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  if (!currentUserId) {
    return (
      <div className="border border-ink-100 rounded-xl p-4 text-center">
        <p className="text-sm text-ink-600 mb-3">Prijavite se da biste kontaktirali prodavca</p>
        <Link href={`/auth/login?redirectTo=/listings/${listingId}`} className="btn-primary w-full justify-center">
          Prijavite se
        </Link>
      </div>
    )
  }

  const sendMessage = async () => {
    if (!message.trim()) return
    setSending(true)

    const { error } = await supabase.from('messages').insert({
      from_user: currentUserId,
      to_user: sellerId,
      listing_id: listingId,
      message: message.trim(),
    })

    if (error) {
      toast.error('Greška pri slanju poruke')
      setSending(false)
      return
    }

    setSent(true)
    toast.success('Poruka poslata!')
    setTimeout(() => router.push('/messages'), 1500)
  }

  if (sent) {
    return (
      <div className="border border-green-200 bg-green-50 rounded-xl p-4 text-center">
        <p className="text-sm font-medium text-green-700">✓ Poruka poslata prodavcu!</p>
        <Link href="/messages" className="text-xs text-green-600 hover:underline mt-1 block">
          Pogledaj sve poruke →
        </Link>
      </div>
    )
  }

  return (
    <div className="border border-ink-100 rounded-xl p-4 space-y-3">
      <p className="text-xs font-medium text-ink-400 uppercase tracking-wide">Kontaktirajte prodavca</p>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        className="input resize-none text-sm"
        placeholder="Napišite poruku..."
      />
      <button onClick={sendMessage} disabled={sending || !message.trim()} className="btn-primary w-full justify-center">
        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
        Pošalji poruku
      </button>
    </div>
  )
}
