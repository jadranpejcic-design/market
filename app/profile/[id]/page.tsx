import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import { notFound } from 'next/navigation'
import { formatDate, getInitials } from '@/lib/utils'
import Image from 'next/image'
import { MapPin, Calendar, Package } from 'lucide-react'
import ListingGrid from '@/components/listings/ListingGrid'

export default async function PublicProfilePage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: profile }, { data: listings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', params.id).single(),
    supabase
      .from('listings')
      .select('*, profiles(id, name, avatar_url)')
      .eq('user_id', params.id)
      .eq('is_sold', false)
      .order('created_at', { ascending: false }),
  ])

  if (!profile) notFound()

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header profil */}
        <div className="bg-white border border-ink-100 rounded-2xl p-6 mb-8 flex items-center gap-5">
          {profile.avatar_url ? (
            <Image src={profile.avatar_url} alt={profile.name || ''} width={72} height={72} className="w-18 h-18 rounded-full object-cover border-2 border-gold-200" />
          ) : (
            <div className="w-18 h-18 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-2xl font-bold border-2 border-gold-200" style={{width:72, height:72}}>
              {getInitials(profile.name)}
            </div>
          )}
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink-950">{profile.name || 'Korisnik'}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-ink-500">
              {profile.location && (
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{profile.location}</span>
              )}
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Član od {formatDate(profile.created_at)}</span>
              <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" />{listings?.length ?? 0} aktivnih oglasa</span>
            </div>
          </div>
        </div>

        <h2 className="font-serif text-xl font-bold text-ink-950 mb-5">Oglasi prodavca</h2>
        <ListingGrid listings={listings ?? []} />
      </div>
    </MainLayout>
  )
}
