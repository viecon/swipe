import { useState, useCallback } from 'react'
import { Check, X } from 'lucide-react'
import { useSwipeGesture } from '../hooks/useSwipeGesture'
import type { Photo } from '../utils/photo'

interface SwipeCardProps {
  photo: Photo
  onSwipeLeft: () => void
  onSwipeRight: () => void
  isTop: boolean
}

export function SwipeCard({ photo, onSwipeLeft, onSwipeRight, isTop }: SwipeCardProps) {
  const [offset, setOffset] = useState({ x: 0, rotation: 0, opacity: 0, direction: 0 })
  const [exiting, setExiting] = useState(false)

  const animateExit = useCallback(
    (direction: 'left' | 'right') => {
      const x = direction === 'right' ? 400 : -400
      const rotation = direction === 'right' ? 15 : -15
      setOffset({ x, rotation, opacity: 1, direction: direction === 'right' ? 1 : -1 })
      setExiting(true)
      setTimeout(() => {
        if (direction === 'right') onSwipeRight()
        else onSwipeLeft()
      }, 250)
    },
    [onSwipeLeft, onSwipeRight],
  )

  const swipeHandlers = useSwipeGesture({
    threshold: 80,
    onSwipeLeft: () => animateExit('left'),
    onSwipeRight: () => animateExit('right'),
    onMove: (deltaX, progress) => {
      const rotation = (deltaX / 400) * 12
      setOffset({
        x: deltaX,
        rotation,
        opacity: progress,
        direction: deltaX > 0 ? 1 : -1,
      })
    },
    onRelease: () => {
      setOffset({ x: 0, rotation: 0, opacity: 0, direction: 0 })
    },
  })

  if (!isTop) {
    return (
      <div className="absolute inset-4 rounded-2xl overflow-hidden bg-white shadow-sm scale-[0.95] opacity-80">
        <img
          src={photo.url}
          alt={photo.name}
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>
    )
  }

  return (
    <div
      className="absolute inset-4 rounded-2xl overflow-hidden bg-white shadow-lg cursor-grab active:cursor-grabbing touch-none"
      style={{
        transform: `translateX(${offset.x}px) rotate(${offset.rotation}deg)`,
        transition: exiting ? 'transform 250ms ease-out' : offset.x === 0 ? 'transform 200ms ease-out' : 'none',
      }}
      {...swipeHandlers}
    >
      <img
        src={photo.url}
        alt={photo.name}
        className="w-full h-full object-cover pointer-events-none"
        draggable={false}
      />

      {/* Keep indicator */}
      <div
        className="absolute top-8 left-6 px-4 py-2 rounded-lg border-3 border-keep flex items-center gap-2 pointer-events-none"
        style={{ opacity: offset.direction > 0 ? offset.opacity : 0 }}
      >
        <Check className="w-6 h-6 text-keep" strokeWidth={3} />
        <span className="text-keep font-bold text-xl tracking-wide">KEEP</span>
      </div>

      {/* Delete indicator */}
      <div
        className="absolute top-8 right-6 px-4 py-2 rounded-lg border-3 border-delete flex items-center gap-2 pointer-events-none"
        style={{ opacity: offset.direction < 0 ? offset.opacity : 0 }}
      >
        <X className="w-6 h-6 text-delete" strokeWidth={3} />
        <span className="text-delete font-bold text-xl tracking-wide">DELETE</span>
      </div>
    </div>
  )
}

interface SwipeCardButtonsProps {
  onDelete: () => void
  onUndo: () => void
  onKeep: () => void
  canUndo: boolean
}

export function SwipeCardButtons({ onDelete, onUndo, onKeep, canUndo }: SwipeCardButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6">
      <button
        onClick={onDelete}
        className="w-14 h-14 rounded-full border-2 border-delete/30 flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-delete/10 active:scale-90"
      >
        <X className="w-7 h-7 text-delete" strokeWidth={2} />
      </button>
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className="w-10 h-10 rounded-full border border-border flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-border/30 active:scale-90 disabled:opacity-20 disabled:cursor-not-allowed"
      >
        <svg className="w-5 h-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7v6h6" />
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
        </svg>
      </button>
      <button
        onClick={onKeep}
        className="w-14 h-14 rounded-full border-2 border-keep/30 flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-keep/10 active:scale-90"
      >
        <Check className="w-7 h-7 text-keep" strokeWidth={2} />
      </button>
    </div>
  )
}
