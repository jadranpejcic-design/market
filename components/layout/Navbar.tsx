'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'
import { getInitials } from '@/lib/utils'
import { Search, Plus, MessageSquare, User, LogOut, Settings, Shield, Menu, X } from 'lucide-react'
import Image from 'next/image'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        setProfile(data)
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        setProfile(data)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('Uspešno ste se odjavili')
    router.push('/')
    router.refresh()
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const isHomePage = pathname === '/'

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-ink-100' : 'bg-white border-b border-ink-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="font-serif text-xl font-bold tracking-tight text-ink-950">
              M<span className="text-gold-500">A</span>RKET
            </span>
          </Link>

          {/* Search Bar - centralni */}
          {!isHomePage && (
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pretraži oglase..."
                  className="input pl-10 pr-4 h-10 text-sm"
                />
              </div>
            </form>
          )}

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link href="/listings/new" className="btn-primary text-sm">
                  <Plus className="w-4 h-4" />
                  Postavi oglas
                </Link>
                <Link href="/messages" className="btn-ghost relative">
                  <MessageSquare className="w-4 h-4" />
                  Poruke
                </Link>
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-ink-50 transition-colors"
                  >
                    {profile?.avatar_url ? (
                      <Image
                        src={profile.avatar_url}
                        alt={profile.name || 'Profil'}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover border border-ink-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-xs font-bold border border-gold-200">
                        {getInitials(profile?.name || user.email)}
                      </div>
                    )}
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-ink-100 rounded-xl shadow-lg py-1 animate-fade-in">
                      <div className="px-4 py-3 border-b border-ink-50">
                        <p className="text-sm font-medium text-ink-900 truncate">{profile?.name || 'Korisnik'}</p>
                        <p className="text-xs text-ink-500 truncate">{user.email}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50 transition-colors">
                        <User className="w-4 h-4" />
                        Moj profil
                      </Link>
                      {profile?.is_admin && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50 transition-colors">
                          <Shield className="w-4 h-4" />
                          Admin panel
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Odjavi se
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-ghost">
                  Prijavi se
                </Link>
                <Link href="/auth/register" className="btn-primary">
                  Registracija
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-ink-50"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-ink-100 bg-white animate-slide-up">
          <div className="px-4 py-3">
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pretraži oglase..."
                  className="input pl-10 h-10 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-4">
                <Search className="w-4 h-4" />
              </button>
            </form>

            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 p-3 bg-ink-50 rounded-lg mb-3">
                  {profile?.avatar_url ? (
                    <Image src={profile.avatar_url} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-sm font-bold">
                      {getInitials(profile?.name || user.email)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">{profile?.name || 'Korisnik'}</p>
                    <p className="text-xs text-ink-500 truncate max-w-[200px]">{user.email}</p>
                  </div>
                </div>
                <Link href="/listings/new" className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-gold-600 hover:bg-gold-50 rounded-lg">
                  <Plus className="w-4 h-4" /> Postavi oglas
                </Link>
                <Link href="/messages" className="flex items-center gap-2 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <MessageSquare className="w-4 h-4" /> Poruke
                </Link>
                <Link href="/profile" className="flex items-center gap-2 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <User className="w-4 h-4" /> Moj profil
                </Link>
                {profile?.is_admin && (
                  <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                    <Shield className="w-4 h-4" /> Admin panel
                  </Link>
                )}
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                  <LogOut className="w-4 h-4" /> Odjavi se
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link href="/auth/login" className="btn-secondary w-full justify-center">
                  Prijavi se
                </Link>
                <Link href="/auth/register" className="btn-primary w-full justify-center">
                  Registracija
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
