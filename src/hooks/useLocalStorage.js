import { useEffect, useState } from 'react'

function readStored (key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored === null ? fallback : JSON.parse(stored)
  } catch {
    return fallback // private browsing or a corrupt value
  }
}

/** Like useState, but the value survives a page reload. */
export function useLocalStorage (key, fallback) {
  const [value, setValue] = useState(() => readStored(key, fallback))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be unavailable; the app still works for this session.
    }
  }, [key, value])

  return [value, setValue]
}
