import { useCallback, useEffect, useState } from 'react'

/** Checks the session cookie. The gate only blocks while a PIN is required. */
export function useAuth() {
  const [state, setState] = useState({ status: 'checking' })

  const check = useCallback(async () => {
    try {
      const res = await fetch('/api/pair/status')
      if (!res.ok) throw new Error()
      const json = await res.json()
      setState({ status: json.authenticated ? 'paired' : 'required' })
    } catch {
      // The computer may be off; local panels still work without it.
      setState({ status: 'paired' })
    }
  }, [])

  useEffect(() => {
    // Defer so the check's state update is not a synchronous effect render.
    const id = setTimeout(check, 0)
    return () => clearTimeout(id)
  }, [check])

  return {
    ...state,
    check,
    paired: () => setState({ status: 'paired' }),
    requirePair: () => setState({ status: 'required' }),
  }
}
