import { SettingsIcon } from '../icons.jsx'
import { MicIndicator } from '../MicIndicator/MicIndicator.jsx'
import { Toast } from '../Toast/Toast.jsx'
import controls from '../../styles/controls.module.css'
import styles from './ControlBar.module.css'

/**
 * The strip below the table: messages on the left, controls at the bottom right.
 * Nothing here covers the score.
 */
export function ControlBar ({ voice, message, onToggleListening, onOpenSettings }) {
  return (
    <nav className={styles.controlBar} aria-label="Controls">
      <Toast message={message} />
      <MicIndicator
        micStatus={voice.micStatus}
        modelStatus={voice.modelStatus}
        level={voice.level}
        isListening={voice.isListening}
        onToggle={onToggleListening}
      />
      <button type="button" className={controls.glassButton} onClick={onOpenSettings} aria-label="Settings">
        <SettingsIcon />
      </button>
    </nav>
  )
}
