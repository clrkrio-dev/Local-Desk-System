import { useCallback, useEffect, useState } from 'react'

/** Everything the dashboard saves locally, kept in an autosave and a save point. */
export const SESSION_KEYS = [
  'desk.customize', 'desk.theme', 'desk.tasks', 'desk.shortcutList',
  'desk.commandList', 'desk.panelOrder', 'desk.collapsedPanels',
  'desk.activity', 'desk.shortcuts',
]

const AUTOSAVE = 'desk.session'
const SAVE_POINT = 'desk.session.saved'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

function capture() {
  const data = {}
  for (const key of SESSION_KEYS) {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) data[key] = raw
    } catch { /* Key unavailable. */ }
  }
  return { at: Date.now(), data }
}

export function useSession() {
  const [savedAt, setSavedAt] = useState(() => (read(SAVE_POINT) || read(AUTOSAVE))?.at || null)

  // Continuous autosave: the session survives reloads and restarts.
  const save = useCallback(() => {
    const snapshot = capture()
    try {
      localStorage.setItem(AUTOSAVE, JSON.stringify(snapshot))
    } catch { /* Storage refused; the app keeps working in memory. */ }
  }, [])

  // Manual save: a stable point that autosave never overwrites.
  const savePoint = useCallback(() => {
    const snapshot = capture()
    try {
      localStorage.setItem(SAVE_POINT, JSON.stringify(snapshot))
      setSavedAt(snapshot.at)
    } catch { /* Storage refused. */ }
  }, [])

  useEffect(() => {
    let timer
    const queue = () => {
      clearTimeout(timer)
      timer = setTimeout(save, 400)
    }
    window.addEventListener('desk:saved', queue)
    window.addEventListener('pagehide', save)
    const first = setTimeout(save, 0)
    return () => {
      clearTimeout(timer)
      clearTimeout(first)
      window.removeEventListener('desk:saved', queue)
      window.removeEventListener('pagehide', save)
    }
  }, [save])

  const restore = useCallback(() => {
    const snapshot = read(SAVE_POINT) || read(AUTOSAVE)
    if (!snapshot) return false
    try {
      for (const [key, raw] of Object.entries(snapshot.data)) localStorage.setItem(key, raw)
    } catch {
      return false
    }
    location.reload()
    return true
  }, [])

  return {
    savedAt,
    save,
    savePoint,
    restore,
    hasSnapshot: Boolean(read(SAVE_POINT) || read(AUTOSAVE)),
  }
}
