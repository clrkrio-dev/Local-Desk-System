import { useState } from 'react'
import Icon from './Icon.jsx'

/** Full-screen gate shown until this device is paired with the computer. */
export default function Pairing({ onPaired }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (pin.length !== 6) {
      setError('Enter the 6-digit PIN.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        onPaired()
      } else {
        setError(data.detail || 'Could not pair. Try again.')
        setPin('')
      }
    } catch {
      setError('Cannot reach the computer. Check that the backend is running.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="pair-gate">
      <section className="pair-card">
        <span className="pair-lock"><Icon name="lock" size={26} /></span>
        <h1>Pair this device</h1>
        <p className="muted">
          Open <code>http://localhost:4000</code> on your computer to see the PIN,
          then enter it here. The PIN changes every 15 minutes.
        </p>
        <form onSubmit={submit}>
          <input className="pair-input" type="text" inputMode="numeric" pattern="[0-9]*"
            autoComplete="one-time-code" placeholder="000000" maxLength={6}
            aria-label="Pairing PIN" value={pin} autoFocus
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} />
          <button className="btn pair-button" type="submit" disabled={busy}>
            {busy ? 'Pairing…' : 'Pair'}
          </button>
        </form>
        {error && <p className="pair-error" role="alert">{error}</p>}
        <p className="muted small pair-foot">Paired devices stay connected for 30 days.</p>
      </section>
    </main>
  )
}
