import { useState } from 'react'
import { cleanUrl, hostOf } from '../links.js'
import BrandIcon from './BrandIcon.jsx'
import Icon from './Icon.jsx'
import ItemForm from './ItemForm.jsx'
import Panel from './Panel.jsx'

export const shortcutFields = [
  { name: 'name', label: 'Name', maxLength: 24 },
  { name: 'url', label: 'Web address', inputMode: 'url' },
]

/** Turns form values into a shortcut, or an error message. */
export function makeShortcut(values, old) {
  const url = cleanUrl(values.url)
  if (!values.name || !url) return { error: 'Enter a name and a web address, like github.com.' }
  const detail = old && old.url === url ? old.detail : hostOf(url)
  return { item: { icon: 'link', tone: 'blue', ...old, id: old?.id || `s${Date.now()}`, name: values.name, url, detail } }
}

export default function Shortcuts({ items, onAdd, onManage, notify }) {
  const [adding, setAdding] = useState(false)

  async function openOnComputer(shortcut) {
    try {
      const res = await fetch('/api/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: shortcut.url, launch: shortcut.launch || [] }),
      })
      if (!res.ok) throw new Error()
      notify(`Opened ${shortcut.name} on your computer`)
    } catch {
      notify('Could not open on your computer — is the backend running?')
    }
  }

  return (
    <Panel
      title="Apps"
      className="area-shortcuts"
      action={onManage && <button className="btn ghost" onClick={onManage}>Edit</button>}
    >
      {items.length === 0 && !onAdd && <p className="muted empty">No apps yet. Add one in Settings.</p>}
      <ul className="cards">
        {items.map((s) => (
          <li key={s.id}>
            <button className="card icon-card" onClick={() => openOnComputer(s)} aria-label={`Open ${s.name} on your computer`} title={`${s.name} — open on your computer`}>
              <span className={`tile ${s.tone}`}>
                {s.brand ? <BrandIcon name={s.brand} size={24} /> : <Icon name={s.icon} size={24} />}
              </span>
            </button>
          </li>
        ))}
        {onAdd && (
          <li>
            <button className="card add icon-card" onClick={() => setAdding(true)} aria-label="Add shortcut" title="Add shortcut">
              <span className="tile"><Icon name="plus" size={24} /></span>
            </button>
          </li>
        )}
      </ul>
      {adding && (
        <ItemForm title="Add shortcut" submit="Add" fields={shortcutFields} make={makeShortcut}
          onClose={() => setAdding(false)} onSave={(item) => { onAdd(item); setAdding(false) }} />
      )}
    </Panel>
  )
}
