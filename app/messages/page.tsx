import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import { redirect } from 'next/navigation'
import MessagesClient from './MessagesClient'

export default async function MessagesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  // Dohvati sve konverzacije (grupisane po partneru i oglasu)
  const { data: messages } = await supabase
    .from('messages')
    .select(`
      *,
      from_profile:profiles!messages_from_user_fkey(id, name, avatar_url),
      to_profile:profiles!messages_to_user_fkey(id, name, avatar_url),
      listing:listings(id, title, images, price)
    `)
    .or(`from_user.eq.${user.id},to_user.eq.${user.id}`)
    .order('created_at', { ascending: false })

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="font-serif text-2xl font-bold text-ink-950 mb-6">Poruke</h1>
        <MessagesClient messages={messages ?? []} currentUserId={user.id} />
      </div>
    </MainLayout>
  )
}
