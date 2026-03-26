import { useState } from 'react'
import { Download, RotateCcw, Check, X, ArrowLeft } from 'lucide-react'
import type { Photo } from '../utils/photo'

interface ResultScreenProps {
  kept: Photo[]
  deleted: Photo[]
  onReset: () => void
}

type Tab = 'kept' | 'deleted'

export function ResultScreen({ kept, deleted, onReset }: ResultScreenProps) {
  const [activeTab, setActiveTab] = useState<Tab>('kept')

  const photos = activeTab === 'kept' ? kept : deleted

  const downloadAll = async () => {
    for (const photo of kept) {
      const a = document.createElement('a')
      a.href = photo.url
      a.download = photo.name
      a.click()
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-safe-top">
        <div className="pt-6 pb-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-sm font-medium text-muted cursor-pointer transition-colors duration-200 hover:text-primary"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Start Over
            </button>
          </div>

          {/* Summary */}
          <div className="flex gap-4 mt-4">
            <div className="flex-1 flex items-center gap-2 p-3 rounded-xl bg-keep/8">
              <Check className="w-5 h-5 text-keep" strokeWidth={2} />
              <div className="text-left">
                <p className="text-lg font-semibold leading-tight">{kept.length}</p>
                <p className="text-xs text-muted">Kept</p>
              </div>
            </div>
            <div className="flex-1 flex items-center gap-2 p-3 rounded-xl bg-delete/8">
              <X className="w-5 h-5 text-delete" strokeWidth={2} />
              <div className="text-left">
                <p className="text-lg font-semibold leading-tight">{deleted.length}</p>
                <p className="text-xs text-muted">To Delete</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex mt-4 bg-border/50 rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('kept')}
              className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer transition-all duration-200 ${
                activeTab === 'kept'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-muted hover:text-primary'
              }`}
            >
              Kept ({kept.length})
            </button>
            <button
              onClick={() => setActiveTab('deleted')}
              className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer transition-all duration-200 ${
                activeTab === 'deleted'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-muted hover:text-primary'
              }`}
            >
              To Delete ({deleted.length})
            </button>
          </div>
        </div>
      </div>

      {/* Photo grid */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted">
            <p className="text-sm">No photos in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-square rounded-lg overflow-hidden"
              >
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div className="flex-shrink-0 px-6 pb-safe-bottom">
        <div className="pb-6 pt-4 flex gap-3">
          {activeTab === 'kept' && kept.length > 0 && (
            <button
              onClick={downloadAll}
              className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-white font-medium text-base cursor-pointer transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"
            >
              <Download className="w-5 h-5" strokeWidth={2} />
              Download Kept
            </button>
          )}
          {activeTab === 'deleted' && deleted.length > 0 && (
            <div className="flex-1 p-4 rounded-xl bg-border/30 text-center">
              <p className="text-sm text-muted leading-relaxed">
                Open your Photos app and manually delete these {deleted.length} photo{deleted.length !== 1 ? 's' : ''}.
              </p>
            </div>
          )}
          <button
            onClick={onReset}
            className="h-12 px-4 rounded-xl border border-border flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-all duration-200 hover:bg-border/30 active:scale-[0.98]"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  )
}
