import { useFullscreen } from '../../hooks/useFullscreen'
import controls from '../../styles/controls.module.css'
import { EnterFullscreenIcon, ExitFullscreenIcon } from '../icons'

/** Enters or leaves full screen. Renders nothing where full screen isn't available. */
export function FullscreenButton () {
  const fullscreen = useFullscreen()
  if (!fullscreen.isAvailable) return null

  return (
    <button type="button" className={controls.glassButton} onClick={fullscreen.toggle}
      aria-label={fullscreen.isFullscreen ? 'Exit full screen' : 'Full screen'}>
      {fullscreen.isFullscreen ? <ExitFullscreenIcon /> : <EnterFullscreenIcon />}
    </button>
  )
}
