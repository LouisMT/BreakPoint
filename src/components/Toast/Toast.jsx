import './Toast.css'

/** A short message in the control strip. The parent decides when to clear it. */
export function Toast ({ message }) {
  return (
    <p className="toast" role="status" aria-live="polite">
      {message && <span key={message.id} className="toast__text">{message.text}</span>}
    </p>
  )
}
