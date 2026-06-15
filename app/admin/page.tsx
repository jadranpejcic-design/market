import { createClient } from '@/lib/supabase/server'
import MainLayout from '@/components/layout/MainLayout'
import { redirect } from 'next/navigation'
import { formatDate, formatPrice } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import AdminActions from './AdminActions'
import { Users, Package, TrendingUp, Star } from 'lucide-react'

export default async function AdminPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profile?.is_admin) redirect('/')

  const [
    { data: listings, count: listingsCount },
    { data: users, count: usersCount },
    { count: featuredCount },
  ] = await Promise.all([
    supabase.from('listings').select('*, profiles(name, email)', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
    supabase.from('profiles').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
    supabase.from('listings').select('id', { count: 'exact', head: true }).eq('is_featured', true),
  ])

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="font-serif text-2xl font-bold text-ink-950 mb-8">Admin Panel</h1>

        {/* Statistike */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Ukupno oglasa', value: listingsCount ?? 0, icon: Package, color: 'text-blue-600 bg-blue-50' },
            { label: 'Korisnici', value: usersCount ?? 0, icon: Users, color: 'text-purple-600 bg-purple-50' },
            { label: 'Istaknuti', value: featuredCount ?? 0, icon: Star, color: 'text-gold-600 bg-gold-50' },
          ].map(stat => (
            <div key={stat.label} className="bg-white border border-ink-100 rounded-xl p-4">
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-ink-950">{stat.value}</p>
              <p className="text-xs text-ink-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Oglasi */}
        <div className="bg-white border border-ink-100 rounded-xl overflow-hidden mb-6">
          <div className="p-4 border-b border-ink-50">
            <h2 className="font-semibold text-ink-900">Poslednji oglasi</h2>
          </div>
          <div className="divide-y divide-ink-50">
            {listings?.map(listing => (
              <div key={listing.id} className="flex items-center gap-3 p-4">
                <div className="w-12 h-12 rounded-lg bg-ink-50 overflow-hidden shrink-0">
                  {listing.images?.[0] ? (
                    <Image src={listing.images[0]} alt="" width={48} height={48} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/listings/${listing.id}`} className="text-sm font-medium text-ink-900 hover:text-gold-600 truncate block">
                    {listing.title}
                  </Link>
                  <p className="text-xs text-ink-500">
                    {(listing.profiles as any)?.name || (listing.profiles as any)?.email} · {formatPrice(listing.price)} · {formatDate(listing.created_at)}
                  </p>
                </div>
                <AdminActions listingId={listing.id} isFeatured={listing.is_featured} />
              </div>
            ))}
          </div>
        </div>

        {/* Korisnici */}
        <div className="bg-white border border-ink-100 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-ink-50">
            <h2 className="font-semibold text-ink-900">Korisnici</h2>
          </div>
          <div className="divide-y divide-ink-50">
            {users?.map(u => (
              <div key={u.id} className="flex items-center gap-3 p-4">
                <div className="w-8 h-8 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-xs font-bold shrink-0">
                  {u.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-900">{u.name || 'Bez imena'}</p>
                  <p className="text-xs text-ink-500">{u.email} · {formatDate(u.created_at)}</p>
                </div>
                {u.is_admin && (
                  <span className="text-xs bg-gold-100 text-gold-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
