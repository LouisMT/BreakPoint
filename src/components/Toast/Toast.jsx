import './Toast.css'

/** A short message along the top edge. The parent decides when to clear it. */
export function Toast ({ message }) {
  if (!message) return null

  return (
    <div key={message.id} className="toast" role="status">
      {message.text}
    </div>
  )
}
