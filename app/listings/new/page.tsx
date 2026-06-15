'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import MainLayout from '@/components/layout/MainLayout'
import ImageUpload from '@/components/listings/ImageUpload'
import { CATEGORIES, SERBIAN_CITIES } from '@/lib/types'
import { Loader2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function NewListingPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !price || !category) {
      toast.error('Popunite obavezna polja')
      return
    }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        price: parseFloat(price),
        category,
        location: location || null,
        images,
      })
      .select()
      .single()

    if (error) {
      toast.error('Greška pri postavljanju oglasa')
      setLoading(false)
      return
    }

    toast.success('Oglas je objavljen!')
    router.push(`/listings/${data.id}`)
  }

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink-950">Postavi oglas</h1>
          <p className="text-ink-500 text-sm mt-1">Popunite informacije o predmetu koji prodajete</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Slike */}
          <div>
            <label className="label text-base font-semibold">
              Fotografije <span className="text-ink-400 font-normal text-sm">(preporučeno)</span>
            </label>
            <ImageUpload images={images} onChange={setImages} maxImages={5} />
          </div>

          <div className="border-t border-ink-100 pt-6">
            {/* Naslov */}
            <div className="mb-4">
              <label className="label">
                Naslov <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="npr. Alan Ford br. 1 - originalno izdanje 1969"
                className="input"
                required
                maxLength={120}
              />
              <p className="text-xs text-ink-400 mt-1">{title.length}/120 karaktera</p>
            </div>

            {/* Kategorija */}
            <div className="mb-4">
              <label className="label">
                Kategorija <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map(cat => (
                  <label
                    key={cat.value}
                    className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${
                      category === cat.value
                        ? 'border-gold-400 bg-gold-50 text-gold-700'
                        : 'border-ink-200 hover:border-ink-300 text-ink-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.value}
                      checked={category === cat.value}
                      onChange={() => setCategory(cat.value)}
                      className="sr-only"
                    />
                    <span>{cat.emoji}</span>
                    <span className="text-sm font-medium">{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Opis */}
            <div className="mb-4">
              <label className="label">Opis</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Opišite predmet detaljno - stanje, istorijat, dimenzije, provenance..."
                className="input resize-none"
                rows={5}
              />
            </div>

            {/* Cena i lokacija */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">
                  Cena (RSD) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="input"
                  required
                  min="0"
                  step="100"
                />
              </div>

              <div>
                <label className="label">Grad</label>
                <select value={location} onChange={(e) => setLocation(e.target.value)} className="input">
                  <option value="">Odaberite grad</option>
                  {SERBIAN_CITIES.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => router.back()} className="btn-secondary">
              Otkaži
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Objavi oglas
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  )
}
