import { useRef, useState } from 'react'
import { ImagePlus, CheckSquare, Square, Trash2, ArrowRight } from 'lucide-react'
import { readPhotosFromFiles, type Photo } from '../utils/photo'

interface ImportScreenProps {
  onStart: (photos: Photo[]) => void
}

export function ImportScreen({ onStart }: ImportScreenProps) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    const newPhotos = await readPhotosFromFiles(e.target.files)
    setPhotos((prev) => [...prev, ...newPhotos])
    const newIds = new Set(selected)
    newPhotos.forEach((p) => newIds.add(p.id))
    setSelected(newIds)
    e.target.value = ''
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === photos.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(photos.map((p) => p.id)))
    }
  }

  const removeSelected = () => {
    setPhotos((prev) => prev.filter((p) => !selected.has(p.id)))
    setSelected(new Set())
  }

  const handleStart = () => {
    const selectedPhotos = photos.filter((p) => selected.has(p.id))
    if (selectedPhotos.length > 0) {
      onStart(selectedPhotos)
    }
  }

  const allSelected = photos.length > 0 && selected.size === photos.length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-safe-top">
        <div className="pt-6 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight">Swipe</h1>
          <p className="text-sm text-muted mt-1">Select photos to start organizing</p>
        </div>
      </div>

      {/* Empty state or photo grid */}
      <div className="flex-1 overflow-y-auto px-6 pb-4">
        {photos.length === 0 ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full mt-8 flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border p-12 cursor-pointer transition-colors duration-200 hover:border-muted active:bg-border/30"
          >
            <ImagePlus className="w-10 h-10 text-muted" strokeWidth={1.5} />
            <div>
              <p className="text-base font-medium">Add Photos</p>
              <p className="text-sm text-muted mt-1">Tap to select from your library</p>
            </div>
          </button>
        ) : (
          <>
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors duration-200 hover:text-muted"
                >
                  {allSelected ? (
                    <CheckSquare className="w-5 h-5" strokeWidth={1.5} />
                  ) : (
                    <Square className="w-5 h-5" strokeWidth={1.5} />
                  )}
                  {allSelected ? 'Deselect All' : 'Select All'}
                </button>
                {selected.size > 0 && (
                  <button
                    onClick={removeSelected}
                    className="flex items-center gap-1.5 text-sm text-delete cursor-pointer transition-colors duration-200 hover:text-delete/70"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    Remove
                  </button>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-sm font-medium cursor-pointer transition-colors duration-200 hover:text-muted"
              >
                <ImagePlus className="w-4 h-4" strokeWidth={1.5} />
                Add More
              </button>
            </div>

            {/* Photo grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {photos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => toggleSelect(photo.id)}
                  className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
                >
                  <img
                    src={photo.url}
                    alt={photo.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div
                    className={`absolute inset-0 transition-colors duration-150 ${
                      selected.has(photo.id)
                        ? 'bg-black/10'
                        : 'bg-black/0 group-hover:bg-black/5'
                    }`}
                  />
                  <div className="absolute top-2 right-2">
                    {selected.has(photo.id) ? (
                      <CheckSquare className="w-5 h-5 text-white drop-shadow-md" strokeWidth={2} />
                    ) : (
                      <Square className="w-5 h-5 text-white/60 drop-shadow-md" strokeWidth={2} />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Bottom action */}
      {photos.length > 0 && (
        <div className="flex-shrink-0 px-6 pb-safe-bottom">
          <div className="pb-6 pt-4">
            <button
              onClick={handleStart}
              disabled={selected.size === 0}
              className="w-full flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-white font-medium text-base cursor-pointer transition-all duration-200 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Start Swiping
              <ArrowRight className="w-5 h-5" strokeWidth={2} />
            </button>
            <p className="text-xs text-muted text-center mt-2">
              {selected.size} photo{selected.size !== 1 ? 's' : ''} selected
            </p>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
