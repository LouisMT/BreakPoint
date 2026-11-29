import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

/**
 * Reads a saved value. The stored JSON is trusted to have the right shape;
 * callers that can receive old or partial data fill in the gaps themselves.
 */
function readStored<T> (key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key)
    return stored === null ? fallback : JSON.parse(stored) as T
  } catch {
    return fallback // private browsing or a corrupt value
  }
}

/** Like useState, but the value survives a page reload. */
export function useLocalStorage<T> (key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStored(key, fallback))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be unavailable; the app still works for this session.
    }
  }, [key, value])

  return [value, setValue]
}
