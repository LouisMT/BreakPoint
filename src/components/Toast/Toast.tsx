import type { TimedMessage } from '../../hooks/useTimedMessage'
import styles from './Toast.module.css'

interface ToastProps {
  message: TimedMessage | null
}

/** A short message in the control strip. The parent decides when to clear it. */
export function Toast ({ message }: ToastProps) {
  return (
    <p className={styles.toast} role="status" aria-live="polite">
      {message && <span key={message.id} className={styles.text}>{message.text}</span>}
    </p>
  )
}
