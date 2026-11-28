import { isInstalledApp } from './fullscreen.js'

/*
 * Works around an iOS bug in home screen apps: at launch, iOS sometimes lays
 * the page out in a window about one status bar shorter than the screen,
 * leaving an empty band at the bottom. The page can't draw outside that
 * window, but a reload gets the correct size. So when the bug is detected at
 * launch, the app reloads itself once. The game is saved, so nothing is lost.
 */

// The bug makes the window shorter by roughly the status bar. A much bigger
// difference means the app really is in a smaller window (e.g. iPad split view).
const MAX_BUG_DIFFERENCE_PX = 120

// iOS sometimes corrects the size by itself shortly after launch.
const CHECK_AFTER_LAUNCH_MS = 1000

// Never reload more often than this, so a bug that survives a reload can't cause a loop.
const MIN_TIME_BETWEEN_RELOADS_MS = 30_000
const LAST_RELOAD_KEY = 'breakpoint.viewportReloadAt'

/** Physical screen height for the current orientation. iOS never swaps screen.width/height. */
function screenHeightForOrientation () {
  const isPortrait = window.matchMedia('(orientation: portrait)').matches
  const { width, height } = window.screen
  return isPortrait ? Math.max(width, height) : Math.min(width, height)
}

export function hasViewportBug () {
  if (!isInstalledApp()) return false

  const shortBy = screenHeightForOrientation() - window.innerHeight
  return shortBy > 0 && shortBy <= MAX_BUG_DIFFERENCE_PX
}

function reloadedRecently () {
  try {
    const last = Number(sessionStorage.getItem(LAST_RELOAD_KEY))
    return Date.now() - last < MIN_TIME_BETWEEN_RELOADS_MS
  } catch {
    return true // without storage there is no loop protection, so don't reload
  }
}

function rememberReload () {
  try {
    sessionStorage.setItem(LAST_RELOAD_KEY, String(Date.now()))
  } catch {
    // Unreachable in practice: reloadedRecently() already returned true without storage.
  }
}

/** Call once at startup. Reloads the page if it opened with the wrong size. */
export function reloadIfLaunchedWithViewportBug () {
  setTimeout(() => {
    if (!hasViewportBug() || reloadedRecently()) return
    rememberReload()
    location.reload()
  }, CHECK_AFTER_LAUNCH_MS)
}

/** The raw numbers, shown in Settings to help diagnose layout problems. */
export function describeViewport () {
  const { width, height } = window.screen
  const visualHeight = Math.round(window.visualViewport?.height ?? window.innerHeight)
  return `Screen ${width}×${height} · window ${window.innerWidth}×${window.innerHeight} · visible ${visualHeight}`
}
