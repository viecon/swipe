import { useState, useCallback, useRef } from 'react'
import { SwipeCard, SwipeCardButtons } from './SwipeCard'
import { ProgressBar } from './ProgressBar'
import type { Photo } from '../utils/photo'

interface SwipeStackProps {
  photos: Photo[]
  onComplete: (kept: Photo[], deleted: Photo[]) => void
}

interface Decision {
  photo: Photo
  action: 'keep' | 'delete'
}

export function SwipeStack({ photos, onComplete }: SwipeStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [kept, setKept] = useState<Photo[]>([])
  const [deleted, setDeleted] = useState<Photo[]>([])
  const [history, setHistory] = useState<Decision[]>([])
  const animatingRef = useRef(false)

  const advance = useCallback(
    (action: 'keep' | 'delete') => {
      if (animatingRef.current) return
      const photo = photos[currentIndex]
      if (!photo) return

      animatingRef.current = true
      setHistory((prev) => [...prev, { photo, action }])

      if (action === 'keep') {
        setKept((prev) => [...prev, photo])
      } else {
        setDeleted((prev) => [...prev, photo])
      }

      const nextIndex = currentIndex + 1
      if (nextIndex >= photos.length) {
        setTimeout(() => {
          const finalKept = action === 'keep' ? [...kept, photo] : kept
          const finalDeleted = action === 'delete' ? [...deleted, photo] : deleted
          onComplete(finalKept, finalDeleted)
        }, 300)
      } else {
        setTimeout(() => {
          setCurrentIndex(nextIndex)
          animatingRef.current = false
        }, 260)
      }
    },
    [currentIndex, photos, kept, deleted, onComplete],
  )

  const undo = useCallback(() => {
    if (history.length === 0 || animatingRef.current) return
    const last = history[history.length - 1]
    setHistory((prev) => prev.slice(0, -1))
    if (last.action === 'keep') {
      setKept((prev) => prev.slice(0, -1))
    } else {
      setDeleted((prev) => prev.slice(0, -1))
    }
    setCurrentIndex((prev) => prev - 1)
  }, [history])

  const currentPhoto = photos[currentIndex]
  const nextPhoto = photos[currentIndex + 1]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-safe-top">
        <div className="pt-6 pb-4">
          <ProgressBar current={currentIndex} total={photos.length} />
        </div>
      </div>

      {/* Card area */}
      <div className="flex-1 relative mx-2">
        {nextPhoto && (
          <SwipeCard
            key={nextPhoto.id + '-next'}
            photo={nextPhoto}
            onSwipeLeft={() => {}}
            onSwipeRight={() => {}}
            isTop={false}
          />
        )}
        {currentPhoto && (
          <SwipeCard
            key={currentPhoto.id}
            photo={currentPhoto}
            onSwipeLeft={() => advance('delete')}
            onSwipeRight={() => advance('keep')}
            isTop={true}
          />
        )}
      </div>

      {/* Buttons */}
      <div className="flex-shrink-0 px-6 pb-safe-bottom">
        <div className="pb-8 pt-4">
          <SwipeCardButtons
            onDelete={() => advance('delete')}
            onUndo={undo}
            onKeep={() => advance('keep')}
            canUndo={history.length > 0}
          />
        </div>
      </div>
    </div>
  )
}
