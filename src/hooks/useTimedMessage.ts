import { useCallback, useEffect, useState } from 'react'

export interface TimedMessage {
  id: string
  text: string
}

/**
 * A message that clears itself after `durationMs`.
 * Each message gets a fresh id, so showing the same text twice still re-animates.
 */
export function useTimedMessage (durationMs: number): [TimedMessage | null, (text: string) => void] {
  const [message, setMessage] = useState<TimedMessage | null>(null)

  const show = useCallback((text: string) => {
    setMessage({ id: crypto.randomUUID(), text })
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), durationMs)
    return () => clearTimeout(timer)
  }, [message, durationMs])

  return [message, show]
}
