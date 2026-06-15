'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import MainLayout from '@/components/layout/MainLayout'
import ImageUpload from '@/components/listings/ImageUpload'
import { CATEGORIES, SERBIAN_CITIES } from '@/lib/types'
import { Loader2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EditListingPage({ params }: { params: { id: string } }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchListing = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('id', params.id)
        .eq('user_id', user.id)
        .single()

      if (error || !data) {
        toast.error('Oglas nije pronađen')
        router.push('/profile')
        return
      }

      setTitle(data.title)
      setDescription(data.description || '')
      setPrice(String(data.price))
      setCategory(data.category)
      setLocation(data.location || '')
      setImages(data.images || [])
      setFetching(false)
    }

    fetchListing()
  }, [params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('listings')
      .update({
        title: title.trim(),
        description: description.trim() || null,
        price: parseFloat(price),
        category,
        location: location || null,
        images,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)

    if (error) {
      toast.error('Greška pri izmeni')
      setLoading(false)
      return
    }

    toast.success('Oglas ažuriran!')
    router.push(`/listings/${params.id}`)
  }

  if (fetching) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-serif text-2xl font-bold text-ink-950">Uredi oglas</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label text-base font-semibold">Fotografije</label>
            <ImageUpload images={images} onChange={setImages} maxImages={5} />
          </div>

          <div className="border-t border-ink-100 pt-6 space-y-4">
            <div>
              <label className="label">Naslov <span className="text-red-500">*</span></label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="input" required maxLength={120} />
            </div>

            <div>
              <label className="label">Kategorija <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map(cat => (
                  <label key={cat.value} className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${category === cat.value ? 'border-gold-400 bg-gold-50 text-gold-700' : 'border-ink-200 hover:border-ink-300 text-ink-600'}`}>
                    <input type="radio" name="category" value={cat.value} checked={category === cat.value} onChange={() => setCategory(cat.value)} className="sr-only" />
                    <span>{cat.emoji}</span>
                    <span className="text-sm font-medium">{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Opis</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} className="input resize-none" rows={5} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Cena (RSD) <span className="text-red-500">*</span></label>
                <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="input" required min="0" />
              </div>
              <div>
                <label className="label">Grad</label>
                <select value={location} onChange={e => setLocation(e.target.value)} className="input">
                  <option value="">Odaberite grad</option>
                  {SERBIAN_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => router.back()} className="btn-secondary">Otkaži</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Sačuvaj izmene
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  )
}
