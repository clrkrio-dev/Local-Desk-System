import { useEffect, useState } from 'react'

const cache = new Map()
const MAX_AGE = 5 * 60 * 1000

/** GETs JSON, remembers it for five minutes, and reports errors instead of hiding them. */
export function useRemote(url) {
  const [state, setState] = useState({ url: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!url) return
    const hit = cache.get(url)
    if (hit && Date.now() - hit.at < MAX_AGE) {
      setState({ url, data: hit.data })
      return
    }
    const abort = new AbortController()
    const limit = setTimeout(() => abort.abort(), 8000)
    let stopped = false
    setState({ url })
    fetch(url, { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? 'Too many requests. Try again in a minute.' : res.status === 422 ? 'Name not found.' : `Request failed (${res.status}).`)
        return res.json()
      })
      .then((data) => {
        cache.set(url, { at: Date.now(), data })
        if (!stopped) setState({ url, data })
      })
      .catch((e) => {
        if (!stopped) setState({ url, error: e.name === 'AbortError' || e instanceof TypeError ? 'No connection.' : e.message })
      })
      .finally(() => clearTimeout(limit))
    return () => {
      stopped = true
      abort.abort()
    }
  }, [url, attempt])

  const current = state.url === url ? state : {}
  return { ...current, retry: () => { cache.delete(url); setAttempt((n) => n + 1) } }
}
