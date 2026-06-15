'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Loader2, ImagePlus } from 'lucide-react'
import toast from 'react-hot-toast'

interface ImageUploadProps {
  images: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
}

export default function ImageUpload({ images, onChange, maxImages = 5 }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const uploadImages = async (files: FileList) => {
    if (images.length + files.length > maxImages) {
      toast.error(`Maksimalno ${maxImages} slika`)
      return
    }

    setUploading(true)
    const newUrls: string[] = []

    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} je prevelik (max 5MB)`)
        continue
      }

      const ext = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const path = `listings/${fileName}`

      const { error } = await supabase.storage
        .from('listings')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (error) {
        toast.error(`Greška pri uploadu: ${file.name}`)
        continue
      }

      const { data } = supabase.storage.from('listings').getPublicUrl(path)
      newUrls.push(data.publicUrl)
    }

    onChange([...images, ...newUrls])
    setUploading(false)

    if (newUrls.length > 0) {
      toast.success(`${newUrls.length} slika dodato`)
    }
  }

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index)
    onChange(updated)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files) uploadImages(e.dataTransfer.files)
  }

  return (
    <div className="space-y-3">
      {/* Grid preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {images.map((url, index) => (
            <div key={url} className="relative aspect-square rounded-lg overflow-hidden border border-ink-200 group">
              <Image
                src={url}
                alt={`Slika ${index + 1}`}
                fill
                className="object-cover"
                sizes="120px"
              />
              {index === 0 && (
                <div className="absolute bottom-1 left-1">
                  <span className="bg-gold-500 text-white text-xs px-1.5 py-0.5 rounded font-medium">Naslovna</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload zona */}
      {images.length < maxImages && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-ink-200 rounded-xl p-6 text-center cursor-pointer hover:border-gold-400 hover:bg-gold-50/30 transition-all"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
              <p className="text-sm text-ink-500">Uploadujem slike...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <ImagePlus className="w-8 h-8 text-ink-300" />
              <p className="text-sm font-medium text-ink-600">
                Prevuci slike ili klikni da odabereš
              </p>
              <p className="text-xs text-ink-400">
                JPG, PNG, WebP · Max 5MB · {images.length}/{maxImages} slika
              </p>
            </div>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && uploadImages(e.target.files)}
      />
    </div>
  )
}
