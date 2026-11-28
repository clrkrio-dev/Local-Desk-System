import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Panel from './Panel.jsx'

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Plain http over Wi-Fi has no Clipboard API, so use the older method.
    const box = document.createElement('textarea')
    box.value = text
    box.readOnly = true
    box.style.cssText = 'position:fixed;opacity:0;top:0'
    document.body.appendChild(box)
    box.select()
    box.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    box.remove()
    return ok
  }
}

export default function Commands({ items }) {
  const [result, setResult] = useState(null)
  const timer = useRef()

  async function run(c) {
    const ok = await copy(c.value)
    setResult({ id: c.id, ok })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setResult(null), 2000)
  }

  return (
    <Panel title="Commands" className="area-commands" action={<span className="muted small">Tap to copy</span>}>
      {items.length === 0 && <p className="muted empty">No commands yet. Add one in Settings.</p>}
      <ul className="rows">
        {items.map((c) => {
          const state = result?.id === c.id ? result : null
          return (
            <li key={c.id}>
              <button className="row command" onClick={() => run(c)}>
                <span>
                  <span className="muted small">{c.label}</span>
                  <code>{c.value}</code>
                </span>
                <span className={`copy ${state ? (state.ok ? 'ok' : 'bad') : ''}`} aria-live="polite">
                  {state ? (state.ok ? 'Copied' : 'Failed') : <Icon name="copy" size={20} />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
