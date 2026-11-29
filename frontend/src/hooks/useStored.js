import { useEffect, useState } from 'react'

/** False when the browser refuses to save (for example, some private windows). */
export const canStore = (() => {
  try {
    localStorage.setItem('desk.probe', '1')
    localStorage.removeItem('desk.probe')
    return true
  } catch {
    return false
  }
})()

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? initial : JSON.parse(saved)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      // Lets the session snapshot follow every saved change.
      window.dispatchEvent(new CustomEvent('desk:saved', { detail: key }))
    } catch {
      /* Kept in memory; the interface warns through canStore. */
    }
  }, [key, value])
  return [value, setValue]
}
