import { MIC_STATUS, type MicStatus } from '../../speech/MicrophoneCapture'
import { MODEL_STATUS, type ModelStatus } from '../../speech/useVoiceCommands'
import { classNames } from '../../utils/classNames'
import { MicIcon, MicOffIcon } from '../icons'
import styles from './MicIndicator.module.css'

const BAR_COUNT = 5
// Speech peaks are usually well below full scale, so the bars are boosted.
const LEVEL_GAIN = 2.5

type Tone = 'live' | 'waiting' | 'error' | 'off'

function describe (micStatus: MicStatus, modelStatus: ModelStatus): { tone: Tone, text: string } {
  if (modelStatus === MODEL_STATUS.FAILED) return { tone: 'error', text: 'Voice unavailable' }
  if (micStatus === MIC_STATUS.DENIED) return { tone: 'error', text: 'Mic blocked' }
  if (micStatus === MIC_STATUS.OFF) return { tone: 'off', text: 'Tap to listen' }
  if (modelStatus === MODEL_STATUS.LOADING) return { tone: 'waiting', text: 'Loading voice…' }
  if (micStatus === MIC_STATUS.LISTENING) return { tone: 'live', text: 'Listening' }
  return { tone: 'waiting', text: 'Reconnecting…' }
}

/**
 * Start/stop button that shows whether the microphone is hearing anything.
 * The bars follow the live input level, so players can see their voice arrive.
 */
interface MicIndicatorProps {
  micStatus: MicStatus
  modelStatus: ModelStatus
  /** Microphone input level, 0 to 1. */
  level: number
  isListening: boolean
  onToggle: () => void
}

export function MicIndicator ({ micStatus, modelStatus, level, isListening, onToggle }: MicIndicatorProps) {
  const { tone, text } = describe(micStatus, modelStatus)
  const litBars = Math.round(Math.min(1, level * LEVEL_GAIN) * BAR_COUNT)

  return (
    <button type="button" className={classNames(styles.mic, styles[tone])} onClick={onToggle}
      aria-pressed={isListening} aria-label={isListening ? 'Stop listening' : 'Start listening'}>
      {isListening ? <MicIcon /> : <MicOffIcon />}

      {isListening && (
        <span className={styles.bars} aria-hidden="true">
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <span key={i} className={i < litBars ? styles.barLit : styles.bar} />
          ))}
        </span>
      )}

      <span className={tone === 'waiting' ? styles.textWaiting : styles.text} aria-live="polite">{text}</span>
    </button>
  )
}
