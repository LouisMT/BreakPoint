import { useEffect } from 'react'
import { measureAppHeight } from '../utils/appHeight.js'

// iOS sometimes corrects the window size a moment after launch, without firing
// a resize event, so the height is checked again a few times.
const RECHECK_AFTER_MS = [100, 500, 1500, 3000]

/**
 * Keeps the CSS variable --app-height equal to the height the app should fill.
 */
export function useAppHeight () {
  useEffect(() => {
    const update = () => {
      document.documentElement.style.setProperty('--app-height', `${measureAppHeight()}px`)
    }

    update()
    const timers = RECHECK_AFTER_MS.map(delay => setTimeout(update, delay))

    const events = ['resize', 'orientationchange', 'pageshow']
    events.forEach(event => window.addEventListener(event, update))
    document.addEventListener('visibilitychange', update)

    return () => {
      timers.forEach(clearTimeout)
      events.forEach(event => window.removeEventListener(event, update))
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
}
