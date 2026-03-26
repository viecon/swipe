import { useState, useCallback } from 'react'
import { ImportScreen } from './components/ImportScreen'
import { SwipeStack } from './components/SwipeStack'
import { ResultScreen } from './components/ResultScreen'
import type { Photo } from './utils/photo'

type Screen = 'import' | 'swipe' | 'result'

function App() {
  const [screen, setScreen] = useState<Screen>('import')
  const [photos, setPhotos] = useState<Photo[]>([])
  const [kept, setKept] = useState<Photo[]>([])
  const [deleted, setDeleted] = useState<Photo[]>([])

  const handleStart = useCallback((selectedPhotos: Photo[]) => {
    setPhotos(selectedPhotos)
    setScreen('swipe')
  }, [])

  const handleComplete = useCallback((keptPhotos: Photo[], deletedPhotos: Photo[]) => {
    setKept(keptPhotos)
    setDeleted(deletedPhotos)
    setScreen('result')
  }, [])

  const handleReset = useCallback(() => {
    setPhotos([])
    setKept([])
    setDeleted([])
    setScreen('import')
  }, [])

  return (
    <div className="h-full max-w-lg mx-auto">
      {screen === 'import' && <ImportScreen onStart={handleStart} />}
      {screen === 'swipe' && <SwipeStack photos={photos} onComplete={handleComplete} />}
      {screen === 'result' && <ResultScreen kept={kept} deleted={deleted} onReset={handleReset} />}
    </div>
  )
}

export default App
