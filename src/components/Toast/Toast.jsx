import styles from './Toast.module.css'

/** A short message in the control strip. The parent decides when to clear it. */
export function Toast ({ message }) {
  return (
    <p className={styles.toast} role="status" aria-live="polite">
      {message && <span key={message.id} className={styles.text}>{message.text}</span>}
    </p>
  )
}
