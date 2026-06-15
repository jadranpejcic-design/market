import Link from 'next/link'
import MainLayout from '@/components/layout/MainLayout'

export default function NotFound() {
  return (
    <MainLayout>
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-6xl mb-4">🔍</p>
          <h1 className="font-serif text-3xl font-bold text-ink-950 mb-2">Stranica nije pronađena</h1>
          <p className="text-ink-500 mb-6">Tražena stranica ne postoji ili je uklonjena.</p>
          <Link href="/" className="btn-primary">
            Nazad na početnu
          </Link>
        </div>
      </div>
    </MainLayout>
  )
}
