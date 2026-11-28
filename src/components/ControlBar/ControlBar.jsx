import { SettingsIcon } from '../icons.jsx'
import { MicIndicator } from '../MicIndicator/MicIndicator.jsx'
import './ControlBar.css'

/** The small floating controls along the bottom edge, centred on the net. */
export function ControlBar ({ voice, onToggleListening, onOpenSettings }) {
  return (
    <nav className="control-bar" aria-label="Controls">
      <MicIndicator
        micStatus={voice.micStatus}
        modelStatus={voice.modelStatus}
        level={voice.level}
        isListening={voice.isListening}
        onToggle={onToggleListening}
      />
      <button type="button" className="glass-button" onClick={onOpenSettings} aria-label="Settings">
        <SettingsIcon />
      </button>
    </nav>
  )
}
