import { isInstalledApp } from './fullscreen.js'

/*
 * Works around an iOS bug in home screen apps: the reported window height is
 * sometimes too small (by about the height of the status bar), which leaves an
 * empty band at the bottom of the screen. Both `100dvh` and pinning to the
 * screen edges follow the wrong value, so the height is measured here instead.
 */

// The bug makes the window shorter by roughly the status bar. A much bigger
// difference means the app really is in a smaller window (e.g. iPad split view),
// so then the window size is trusted.
const MAX_BUG_DIFFERENCE_PX = 120

/** Physical screen height for the current orientation. iOS never swaps screen.width/height. */
function screenHeightForOrientation () {
  const isPortrait = window.matchMedia('(orientation: portrait)').matches
  const { width, height } = window.screen
  return isPortrait ? Math.max(width, height) : Math.min(width, height)
}

/** The height the app should fill, in CSS pixels. */
export function measureAppHeight () {
  const windowHeight = window.innerHeight
  if (!isInstalledApp()) return windowHeight

  const screenHeight = screenHeightForOrientation()
  const shortBy = screenHeight - windowHeight
  const looksLikeTheBug = shortBy > 0 && shortBy <= MAX_BUG_DIFFERENCE_PX

  return looksLikeTheBug ? screenHeight : windowHeight
}

/** The raw numbers, shown in Settings to help diagnose layout problems. */
export function describeViewport () {
  const { width, height } = window.screen
  return `Screen ${width}×${height} · window ${window.innerWidth}×${window.innerHeight} · app ${measureAppHeight()}`
}
