import { useEffect, useState } from 'react'

const HISTORY = 30
const POLL_MS = 1000
const RECONNECT_MS = 3000

/** Live stats from the backend: WebSocket when available, polling as a fallback. */
export function useStats() {
  const [state, setState] = useState({ data: null, history: [] })

  useEffect(() => {
    let stopped = false
    let socket = null
    let pollTimer = null
    let reconnectTimer = null

    const remember = (json) => {
      if (stopped || typeof json?.cpu !== 'number') return
      setState((s) => ({ data: json, history: [...s.history, json.cpu].slice(-HISTORY) }))
    }

    const clear = () => {
      if (!stopped) setState((s) => (s.data ? { data: null, history: [] } : s))
    }

    async function poll() {
      if (document.hidden) return
      const abort = new AbortController()
      const limit = setTimeout(() => abort.abort(), 800)
      try {
        const res = await fetch('/api/stats', { signal: abort.signal })
        if (res.ok) {
          const json = await res.json()
          if (typeof json.cpu === 'number' && !stopped) {
            remember(json)
            return
          }
        }
      } catch {
        /* Backend not reachable yet. */
      } finally {
        clearTimeout(limit)
      }
      clear() // Do not leave old readings on screen as if they were live.
    }

    function startPolling() {
      if (pollTimer) return
      poll()
      pollTimer = setInterval(poll, POLL_MS)
    }

    function stopPolling() {
      clearInterval(pollTimer)
      pollTimer = null
    }

    function connect() {
      if (stopped) return
      const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:'
      try {
        socket = new WebSocket(`${scheme}//${location.host}/ws/stats`)
      } catch {
        startPolling()
        return
      }
      socket.onmessage = (event) => {
        try {
          const json = JSON.parse(event.data)
          if (typeof json.cpu !== 'number') return
          stopPolling()
          clearTimeout(reconnectTimer)
          remember(json)
        } catch {
          /* Ignore a malformed frame. */
        }
      }
      socket.onerror = (event) => event.currentTarget.close()
      socket.onclose = () => {
        if (stopped) return
        startPolling()
        reconnectTimer = setTimeout(connect, RECONNECT_MS)
      }
    }

    poll() // Show data immediately if the backend is already up.
    connect()

    return () => {
      stopped = true
      stopPolling()
      clearTimeout(reconnectTimer)
      socket?.close()
    }
  }, [])

  return state
}
