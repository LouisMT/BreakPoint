import { MIC_STATUS } from '../../speech/MicrophoneCapture.js'
import { MODEL_STATUS } from '../../speech/useVoiceCommands.js'
import { classNames } from '../../utils/classNames.js'
import { MicIcon, MicOffIcon } from '../icons.jsx'
import styles from './MicIndicator.module.css'

const BAR_COUNT = 5
// Speech peaks are usually well below full scale, so the bars are boosted.
const LEVEL_GAIN = 2.5

function describe (micStatus, modelStatus) {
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
export function MicIndicator ({ micStatus, modelStatus, level, isListening, onToggle }) {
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
