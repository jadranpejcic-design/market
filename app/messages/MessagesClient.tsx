'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import Link from 'next/link'
import { getInitials, formatDate, formatPrice } from '@/lib/utils'
import { Send, Loader2, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'

interface MessagesClientProps {
  messages: any[]
  currentUserId: string
}

// Grupišemo poruke po konverzaciji (partnerId + listingId)
function groupConversations(messages: any[], currentUserId: string) {
  const convMap = new Map<string, any>()

  for (const msg of messages) {
    const partnerId = msg.from_user === currentUserId ? msg.to_user : msg.from_user
    const partnerProfile = msg.from_user === currentUserId ? msg.to_profile : msg.from_profile
    const key = `${partnerId}__${msg.listing_id || 'null'}`

    if (!convMap.has(key)) {
      convMap.set(key, {
        key,
        partnerId,
        partnerProfile,
        listing: msg.listing,
        lastMessage: msg,
        unread: 0,
      })
    }

    const conv = convMap.get(key)!
    if (!msg.is_read && msg.to_user === currentUserId) {
      conv.unread++
    }
  }

  return Array.from(convMap.values())
}

export default function MessagesClient({ messages: initialMessages, currentUserId }: MessagesClientProps) {
  const [allMessages, setAllMessages] = useState(initialMessages)
  const [activeConv, setActiveConv] = useState<any>(null)
  const [chatMessages, setChatMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const conversations = groupConversations(allMessages, currentUserId)

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('messages-realtime')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `to_user=eq.${currentUserId}`,
      }, (payload) => {
        setAllMessages(prev => [payload.new as any, ...prev])
        if (activeConv && (payload.new as any).from_user === activeConv.partnerId) {
          setChatMessages(prev => [...prev, payload.new as any])
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentUserId, activeConv])

  // Load chat poruke kada se otvori konverzacija
  useEffect(() => {
    if (!activeConv) return

    const loadChat = async () => {
      const query = supabase
        .from('messages')
        .select('*, from_profile:profiles!messages_from_user_fkey(id, name, avatar_url)')
        .or(`and(from_user.eq.${currentUserId},to_user.eq.${activeConv.partnerId}),and(from_user.eq.${activeConv.partnerId},to_user.eq.${currentUserId})`)
        .order('created_at', { ascending: true })

      if (activeConv.listing?.id) {
        query.eq('listing_id', activeConv.listing.id)
      }

      const { data } = await query
      setChatMessages(data || [])

      // Označi kao pročitano
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('to_user', currentUserId)
        .eq('from_user', activeConv.partnerId)
    }

    loadChat()
  }, [activeConv])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConv) return
    setSending(true)

    const { error } = await supabase.from('messages').insert({
      from_user: currentUserId,
      to_user: activeConv.partnerId,
      listing_id: activeConv.listing?.id || null,
      message: newMessage.trim(),
    })

    if (error) {
      toast.error('Greška pri slanju')
    } else {
      setChatMessages(prev => [...prev, {
        id: Date.now(),
        from_user: currentUserId,
        message: newMessage.trim(),
        created_at: new Date().toISOString(),
      }])
      setNewMessage('')
    }
    setSending(false)
  }

  if (conversations.length === 0) {
    return (
      <div className="text-center py-20">
        <MessageSquare className="w-12 h-12 text-ink-200 mx-auto mb-3" />
        <p className="text-ink-500 font-medium">Nemate poruka</p>
        <p className="text-sm text-ink-400 mt-1">Kontaktirajte prodavca na stranici oglasa</p>
      </div>
    )
  }

  return (
    <div className="flex gap-0 border border-ink-100 rounded-xl overflow-hidden bg-white" style={{ height: '600px' }}>
      {/* Lista konverzacija */}
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 border-r border-ink-100`}>
        <div className="p-3 border-b border-ink-50">
          <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Konverzacije</p>
        </div>
        <div className="overflow-y-auto flex-1">
          {conversations.map(conv => (
            <button
              key={conv.key}
              onClick={() => setActiveConv(conv)}
              className={`w-full flex items-start gap-3 p-3 text-left hover:bg-ink-50 transition-colors border-b border-ink-50 last:border-0 ${activeConv?.key === conv.key ? 'bg-gold-50/50' : ''}`}
            >
              {conv.partnerProfile?.avatar_url ? (
                <Image src={conv.partnerProfile.avatar_url} alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-sm font-bold shrink-0">
                  {getInitials(conv.partnerProfile?.name)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-ink-900 truncate">{conv.partnerProfile?.name || 'Korisnik'}</p>
                  {conv.unread > 0 && (
                    <span className="bg-gold-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </div>
                {conv.listing && (
                  <p className="text-xs text-gold-600 truncate">{conv.listing.title}</p>
                )}
                <p className="text-xs text-ink-400 truncate mt-0.5">{conv.lastMessage?.message}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat */}
      {activeConv ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="p-3 border-b border-ink-100 flex items-center gap-3">
            <button onClick={() => setActiveConv(null)} className="md:hidden text-ink-500 hover:text-ink-900">←</button>
            {activeConv.partnerProfile?.avatar_url ? (
              <Image src={activeConv.partnerProfile.avatar_url} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-sm font-bold">
                {getInitials(activeConv.partnerProfile?.name)}
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-ink-900">{activeConv.partnerProfile?.name || 'Korisnik'}</p>
              {activeConv.listing && (
                <Link href={`/listings/${activeConv.listing.id}`} className="text-xs text-gold-600 hover:underline truncate">
                  {activeConv.listing.title}
                </Link>
              )}
            </div>
          </div>

          {/* Poruke */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map(msg => {
              const isMine = msg.from_user === currentUserId
              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                    isMine
                      ? 'bg-gold-500 text-white rounded-tr-sm'
                      : 'bg-ink-100 text-ink-900 rounded-tl-sm'
                  }`}>
                    <p>{msg.message}</p>
                    <p className={`text-xs mt-1 ${isMine ? 'text-gold-200' : 'text-ink-400'}`}>
                      {formatDate(msg.created_at)}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-ink-100">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Napišite poruku..."
                className="input flex-1 text-sm"
              />
              <button onClick={sendMessage} disabled={sending || !newMessage.trim()} className="btn-primary px-4">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center text-ink-400">
          <div className="text-center">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 text-ink-200" />
            <p className="text-sm">Odaberite konverzaciju</p>
          </div>
        </div>
      )}
    </div>
  )
}
