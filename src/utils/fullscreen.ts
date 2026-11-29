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
    window.matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true // older iOS
}

export function canGoFullscreen (): boolean {
  return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled)
}

function isFullscreen (): boolean {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement)
}

/**
 * Enters full screen if the browser allows it. Must be called from a tap.
 * Failing is harmless, so errors are ignored.
 */
export function enterFullscreen (): void {
  if (isInstalledApp() || !canGoFullscreen() || isFullscreen()) return

  const page = document.documentElement
  if (page.requestFullscreen) {
    page.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
  } else if (page.webkitRequestFullscreen) {
    page.webkitRequestFullscreen() // iPads before iPadOS 16.4
  }
}
