import type { TimedMessage } from '../../hooks/useTimedMessage'
import type { VoiceControl } from '../../speech/useVoiceCommands'
import { SettingsIcon } from '../icons'
import { MicIndicator } from '../MicIndicator/MicIndicator'
import { Toast } from '../Toast/Toast'
import controls from '../../styles/controls.module.css'
import styles from './ControlBar.module.css'

/**
 * The strip below the table: messages on the left, controls at the bottom right.
 * Nothing here covers the score.
 */
interface ControlBarProps {
  voice: VoiceControl
  message: TimedMessage | null
  onToggleListening: () => void
  onOpenSettings: () => void
}

export function ControlBar ({ voice, message, onToggleListening, onOpenSettings }: ControlBarProps) {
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
