import { useEffect, useState } from 'react'
import { canGoFullscreen, enterFullscreen, exitFullscreen, isFullscreen, isInstalledApp, onFullscreenChange } from '../utils/fullscreen'

export interface FullscreenControl {
  /** False where full screen isn't possible (iPhone Safari) or not needed (home screen app). */
  isAvailable: boolean
  isFullscreen: boolean
  toggle: () => void
}

/** Full screen state that follows the browser, also when the player leaves full screen with a gesture or Esc. */
export function useFullscreen (): FullscreenControl {
  const [active, setActive] = useState(isFullscreen)

  useEffect(() => onFullscreenChange(() => setActive(isFullscreen())), [])

  return {
    isAvailable: canGoFullscreen() && !isInstalledApp(),
    isFullscreen: active,
    toggle: () => (active ? exitFullscreen() : enterFullscreen())
  }
}
