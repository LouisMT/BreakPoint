/**
 * Full screen support.
 *
 * Android, iPad and desktop browsers can put a page in full screen. Safari on
 * iPhone cannot (it only allows videos), so there the only way to hide the
 * browser bars is to open BreakPoint from a home screen icon.
 */

/** True when opened from a home screen icon, so there are no browser bars to hide. */
export function isInstalledApp (): boolean {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches
}

export function canGoFullscreen (): boolean {
  return document.fullscreenEnabled
}

export function isFullscreen (): boolean {
  return document.fullscreenElement !== null
}

/**
 * Enters full screen if the browser allows it. Must be called from a tap.
 * Failing is harmless, so errors are ignored.
 */
export function enterFullscreen (): void {
  if (!canGoFullscreen() || isFullscreen()) return
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
}

export function exitFullscreen (): void {
  if (!isFullscreen()) return
  document.exitFullscreen().catch(() => {})
}

/** Calls `listener` whenever the page enters or leaves full screen. Returns a function that stops listening. */
export function onFullscreenChange (listener: () => void): () => void {
  document.addEventListener('fullscreenchange', listener)
  return () => document.removeEventListener('fullscreenchange', listener)
}
