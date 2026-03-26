import { useRef, useCallback } from 'react'

interface SwipeState {
  startX: number
  startY: number
  currentX: number
  isDragging: boolean
}

interface UseSwipeGestureOptions {
  threshold?: number
  onSwipeLeft: () => void
  onSwipeRight: () => void
  onMove?: (deltaX: number, progress: number) => void
  onRelease?: () => void
}

export function useSwipeGesture({
  threshold = 100,
  onSwipeLeft,
  onSwipeRight,
  onMove,
  onRelease,
}: UseSwipeGestureOptions) {
  const state = useRef<SwipeState>({
    startX: 0,
    startY: 0,
    currentX: 0,
    isDragging: false,
  })

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0]
    state.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: 0,
      isDragging: true,
    }
  }, [])

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!state.current.isDragging) return
      const touch = e.touches[0]
      const deltaX = touch.clientX - state.current.startX
      state.current.currentX = deltaX
      const progress = Math.min(Math.abs(deltaX) / threshold, 1)
      onMove?.(deltaX, progress)
    },
    [threshold, onMove],
  )

  const handleTouchEnd = useCallback(() => {
    if (!state.current.isDragging) return
    state.current.isDragging = false
    const deltaX = state.current.currentX

    if (Math.abs(deltaX) >= threshold) {
      if (deltaX > 0) {
        onSwipeRight()
      } else {
        onSwipeLeft()
      }
    } else {
      onRelease?.()
    }
  }, [threshold, onSwipeLeft, onSwipeRight, onRelease])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    state.current = {
      startX: e.clientX,
      startY: e.clientY,
      currentX: 0,
      isDragging: true,
    }
  }, [])

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!state.current.isDragging) return
      const deltaX = e.clientX - state.current.startX
      state.current.currentX = deltaX
      const progress = Math.min(Math.abs(deltaX) / threshold, 1)
      onMove?.(deltaX, progress)
    },
    [threshold, onMove],
  )

  const handleMouseUp = useCallback(() => {
    if (!state.current.isDragging) return
    state.current.isDragging = false
    const deltaX = state.current.currentX

    if (Math.abs(deltaX) >= threshold) {
      if (deltaX > 0) {
        onSwipeRight()
      } else {
        onSwipeLeft()
      }
    } else {
      onRelease?.()
    }
  }, [threshold, onSwipeLeft, onSwipeRight, onRelease])

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    onMouseDown: handleMouseDown,
    onMouseMove: handleMouseMove,
    onMouseUp: handleMouseUp,
    onMouseLeave: handleMouseUp,
  }
}
