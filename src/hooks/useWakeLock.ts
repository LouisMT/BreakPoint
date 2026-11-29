import { useEffect } from 'react'

/**
 * Keeps the screen on while `active` is true.
 *
 * The browser drops the lock whenever the page is hidden, so it is requested
 * again each time the page becomes visible.
 */
export function useWakeLock (active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return

    let lock: WakeLockSentinel | null = null
    let cancelled = false

    const request = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const newLock = await navigator.wakeLock.request('screen')
        if (cancelled) newLock.release()
        else lock = newLock
      } catch {
        // Refused, for example in Low Power Mode. The app still works.
      }
    }

    request()
    document.addEventListener('visibilitychange', request)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', request)
      lock?.release().catch(() => {})
    }
  }, [active])
}
