import { useCallback, useEffect, useState } from 'react'

/**
 * A message that clears itself after `durationMs`.
 * Each message gets a fresh id, so showing the same text twice still re-animates.
 */
export function useTimedMessage (durationMs) {
  const [message, setMessage] = useState(null)

  const show = useCallback(text => {
    setMessage({ id: crypto.randomUUID(), text })
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), durationMs)
    return () => clearTimeout(timer)
  }, [message, durationMs])

  return [message, show]
}
