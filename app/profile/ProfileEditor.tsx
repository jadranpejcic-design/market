'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { SERBIAN_CITIES } from '@/lib/types'
import type { Profile } from '@/lib/types'
import { Loader2, Save, Edit2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface ProfileEditorProps {
  profile: Profile | null
}

export default function ProfileEditor({ profile }: ProfileEditorProps) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile?.name || '')
  const [location, setLocation] = useState(profile?.location || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSave = async () => {
    setLoading(true)
    const { error } = await supabase
      .from('profiles')
      .update({ name: name.trim(), location: location || null, phone: phone.trim() || null, updated_at: new Date().toISOString() })
      .eq('id', profile?.id)

    if (error) {
      toast.error('Greška pri čuvanju')
    } else {
      toast.success('Profil ažuriran!')
      setEditing(false)
      router.refresh()
    }
    setLoading(false)
  }

  if (!editing) {
    return (
      <button onClick={() => setEditing(true)} className="btn-secondary w-full justify-center">
        <Edit2 className="w-4 h-4" />
        Uredi profil
      </button>
    )
  }

  return (
    <div className="bg-white border border-ink-100 rounded-2xl p-5 space-y-4">
      <h3 className="font-semibold text-ink-900 text-sm">Uredi profil</h3>

      <div>
        <label className="label">Ime i prezime</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} className="input" placeholder="Vaše ime" />
      </div>

      <div>
        <label className="label">Telefon</label>
        <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="input" placeholder="+381 6x xxx xxxx" />
      </div>

      <div>
        <label className="label">Grad</label>
        <select value={location} onChange={e => setLocation(e.target.value)} className="input">
          <option value="">Odaberite grad</option>
          {SERBIAN_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
        </select>
      </div>

      <div className="flex gap-2 pt-1">
        <button onClick={() => setEditing(false)} className="btn-ghost flex-1 justify-center">Otkaži</button>
        <button onClick={handleSave} disabled={loading} className="btn-primary flex-1 justify-center">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Sačuvaj
        </button>
      </div>
    </div>
  )
}
