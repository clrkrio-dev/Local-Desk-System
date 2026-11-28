import { useEffect, useState } from 'react'

export const MODES = { focus: 25, short: 5, long: 15 }

/** Counts down against a timestamp, so it stays correct if Safari sleeps. */
export function useTimer() {
  const [mode, setMode] = useState('focus')
  const [left, setLeft] = useState(MODES.focus * 60)
  const [endsAt, setEndsAt] = useState(null)

  useEffect(() => {
    if (!endsAt) return
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) setEndsAt(null)
    }, 250)
    return () => clearInterval(id)
  }, [endsAt])

  const total = MODES[mode] * 60
  const pick = (next) => {
    setMode(next)
    setEndsAt(null)
    setLeft(MODES[next] * 60)
  }
  const toggle = () => {
    if (endsAt) {
      setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
      setEndsAt(null)
    } else {
      const from = left || total
      setLeft(from)
      setEndsAt(Date.now() + from * 1000)
    }
  }
  return { mode, left, total, running: Boolean(endsAt), pick, toggle, reset: () => pick(mode) }
}
