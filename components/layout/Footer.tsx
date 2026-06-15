import Link from 'next/link'
import { CATEGORIES } from '@/lib/types'

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-ink-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="font-serif text-xl font-bold text-white">
              M<span className="text-gold-400">A</span>RKET
            </span>
            <p className="mt-3 text-sm text-ink-400 leading-relaxed">
              Premium marketplace za retke knjige, stripove, satove, antikvitete i kolekcionarske predmete u Srbiji.
            </p>
          </div>

          {/* Kategorije */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4">Kategorije</h4>
            <ul className="space-y-2">
              {CATEGORIES.map(cat => (
                <li key={cat.value}>
                  <Link
                    href={`/search?category=${cat.value}`}
                    className="text-sm text-ink-400 hover:text-gold-400 transition-colors"
                  >
                    {cat.emoji} {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Linkovi */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4">MARKET</h4>
            <ul className="space-y-2">
              <li><Link href="/search" className="text-sm text-ink-400 hover:text-gold-400 transition-colors">Svi oglasi</Link></li>
              <li><Link href="/listings/new" className="text-sm text-ink-400 hover:text-gold-400 transition-colors">Postavi oglas</Link></li>
              <li><Link href="/auth/register" className="text-sm text-ink-400 hover:text-gold-400 transition-colors">Registracija</Link></li>
              <li><Link href="/auth/login" className="text-sm text-ink-400 hover:text-gold-400 transition-colors">Prijava</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4">Info</h4>
            <ul className="space-y-2">
              <li><span className="text-sm text-ink-400">Srbija 🇷🇸</span></li>
              <li><span className="text-sm text-ink-400">Plaćanje: lično / transfer</span></li>
              <li><span className="text-sm text-ink-400">Besplato postavljanje</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ink-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} MARKET. Sva prava zadržana.
          </p>
          <p className="text-xs text-ink-600">
            Napravljen sa ♥ za ljubitelje retkih stvari
          </p>
        </div>
      </div>
    </footer>
  )
}
