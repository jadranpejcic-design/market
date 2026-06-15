import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import { redirect } from 'next/navigation'
import { formatDate, getInitials, formatPrice } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { CATEGORIES } from '@/lib/types'
import ProfileEditor from './ProfileEditor'
import { MapPin, Calendar, Package, Plus } from 'lucide-react'

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const [{ data: profile }, { data: listings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('listings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Sidebar profil */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-white border border-ink-100 rounded-2xl p-6">
              <div className="flex flex-col items-center text-center mb-5">
                {profile?.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.name || ''}
                    width={80}
                    height={80}
                    className="w-20 h-20 rounded-full object-cover border-2 border-gold-200 mb-3"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-2xl font-bold border-2 border-gold-200 mb-3">
                    {getInitials(profile?.name || user.email)}
                  </div>
                )}
                <h2 className="font-semibold text-ink-900">{profile?.name || 'Korisnik'}</h2>
                <p className="text-sm text-ink-500">{user.email}</p>
              </div>

              <div className="space-y-2 text-sm text-ink-500 border-t border-ink-50 pt-4">
                {profile?.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-ink-300" />
                    {profile.location}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-ink-300" />
                  Član od {profile?.created_at ? formatDate(profile.created_at) : ''}
                </div>
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-ink-300" />
                  {listings?.length ?? 0} oglasa
                </div>
              </div>
            </div>

            {/* Uredi profil */}
            <ProfileEditor profile={profile} />
          </div>

          {/* Moji oglasi */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold text-ink-950">Moji oglasi</h2>
              <Link href="/listings/new" className="btn-primary text-sm">
                <Plus className="w-4 h-4" /> Novi oglas
              </Link>
            </div>

            {!listings || listings.length === 0 ? (
              <div className="text-center py-16 bg-ink-50 rounded-xl border border-ink-100">
                <p className="text-4xl mb-3">📋</p>
                <p className="font-medium text-ink-600 mb-1">Nemate aktivnih oglasa</p>
                <p className="text-sm text-ink-400 mb-5">Postavljanje je besplatno i traje manje od minute</p>
                <Link href="/listings/new" className="btn-primary">
                  <Plus className="w-4 h-4" /> Postavi prvi oglas
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map(listing => {
                  const category = CATEGORIES.find(c => c.value === listing.category)
                  return (
                    <div key={listing.id} className="bg-white border border-ink-100 rounded-xl p-4 flex items-center gap-4 hover:border-ink-200 transition-colors">
                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded-lg bg-ink-50 overflow-hidden shrink-0">
                        {listing.images?.[0] ? (
                          <Image src={listing.images[0]} alt={listing.title} width={64} height={64} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">{category?.emoji}</div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <Link href={`/listings/${listing.id}`} className="font-medium text-ink-900 hover:text-gold-600 transition-colors text-sm line-clamp-1">
                          {listing.title}
                        </Link>
                        <p className="text-sm font-bold text-ink-800 mt-0.5">{formatPrice(listing.price)}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-ink-400">{formatDate(listing.created_at)}</span>
                          {listing.is_sold && (
                            <span className="text-xs bg-ink-100 text-ink-500 px-2 py-0.5 rounded-full">Prodato</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link href={`/listings/${listing.id}/edit`} className="text-xs btn-ghost py-1.5 px-3">
                          Uredi
                        </Link>
                        <Link href={`/listings/${listing.id}`} className="text-xs btn-secondary py-1.5 px-3">
                          Pregled
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
