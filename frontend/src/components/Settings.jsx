import { useState } from 'react'
import { themes } from '../themes.js'
import Confirm from './Confirm.jsx'
import ItemForm from './ItemForm.jsx'
import Panel from './Panel.jsx'
import { makeShortcut, shortcutFields } from './Shortcuts.jsx'

const commandFields = [
  { name: 'label', label: 'Label', maxLength: 32 },
  { name: 'value', label: 'Command' },
]
const makeCommand = (values, old) =>
  values.label && values.value
    ? { item: { id: old?.id || `c${Date.now()}`, ...values } }
    : { error: 'Enter a label and a command.' }

function Editor({ noun, items, fields, make, title, detail, onChange, notify }) {
  const [editing, setEditing] = useState(null) // an item, or {} for a new one
  const [removing, setRemoving] = useState(null)
  const isNew = editing && !editing.id

  function save(item) {
    onChange(isNew ? [...items, item] : items.map((x) => (x.id === item.id ? item : x)))
    setEditing(null)
    notify(isNew ? 'Added' : 'Saved')
  }

  return (
    <Panel className="settings" title={`${noun}s`} action={<button className="btn ghost" onClick={() => setEditing({})}>Add</button>}>
      {items.length === 0 && <p className="muted empty">No {noun.toLowerCase()}s yet.</p>}
      <ul className="rows">
        {items.map((x) => (
          <li key={x.id} className="row">
            <span><strong>{x[title]}</strong><span className="muted small">{x[detail]}</span></span>
            <button className="btn ghost" aria-label={`Edit ${x[title]}`} onClick={() => setEditing(x)}>Edit</button>
            <button className="btn ghost danger-text" aria-label={`Remove ${x[title]}`} onClick={() => setRemoving(x)}>Remove</button>
          </li>
        ))}
      </ul>
      {editing && (
        <ItemForm title={`${isNew ? 'Add' : 'Edit'} ${noun.toLowerCase()}`} submit="Save" fields={fields}
          item={isNew ? undefined : editing} make={make} onSave={save} onClose={() => setEditing(null)} />
      )}
      {removing && (
        <Confirm title={`Remove ${removing[title]}?`} text="This will be deleted from this iPad." action="Remove"
          onClose={() => setRemoving(null)}
          onConfirm={() => { onChange(items.filter((x) => x.id !== removing.id)); notify('Removed') }} />
      )}
    </Panel>
  )
}

function SessionPanel({ session, notify }) {
  const [confirm, setConfirm] = useState(false)
  const when = session.savedAt ? new Date(session.savedAt).toLocaleString() : 'Not saved yet'

  return (
    <Panel title="Session" className="area-session">
      <p className="muted small">Your layout, theme, tasks, shortcuts and activity save automatically on this device.</p>
      <p className="muted small">Save now keeps a restore point. Last saved: {when}</p>
      <div className="list-foot">
        <button className="btn ghost" onClick={() => { session.savePoint(); notify('Session saved') }}>Save now</button>
        <button className="btn ghost" disabled={!session.hasSnapshot} onClick={() => setConfirm(true)}>Restore saved session</button>
      </div>
      {confirm && (
        <Confirm title="Restore saved session?"
          text="Your current layout, tasks and shortcuts will be replaced with the last saved snapshot."
          action="Restore" onClose={() => setConfirm(false)}
          onConfirm={() => { session.restore() }} />
      )}
    </Panel>
  )
}

export default function Settings({ theme, setTheme, shortcuts, setShortcuts, commands, setCommands, reset, notify, auth, session }) {
  const [confirm, setConfirm] = useState(false)

  async function signOut() {
    try {
      await fetch('/api/pair/signout', { method: 'POST' })
    } catch {
      /* The computer may be off; clear the gate locally anyway. */
    }
    auth?.requirePair()
  }

  return (
    <>
      <SessionPanel session={session} notify={notify} />
      <Panel title="Security" className="area-security">
        <p className="muted small">This device is paired with the computer. Sign out to require the PIN again.</p>
        <div className="list-foot">
          <button className="btn ghost danger-text" onClick={signOut}>Sign out this device</button>
        </div>
      </Panel>
      <Panel title="iPad shortcut" className="area-ipad">
        <p className="muted small">
          Open <code>{window.location.origin}</code> in Safari on your iPad, then tap
          Share → Add to Home Screen. It opens like an app with its own icon.
        </p>
        <p className="muted small">On the computer, use its network address instead of <code>localhost</code>.</p>
        <div className="list-foot">
          <button className="btn ghost" onClick={() => {
            const text = window.location.origin
            if (navigator.clipboard?.writeText) {
              navigator.clipboard.writeText(text).then(() => notify('Address copied'), () => notify(text))
            } else {
              notify(text)
            }
          }}>Copy address</button>
        </div>
      </Panel>
      <Panel title="Theme" className="area-theme">
        <div className="segmented">
          {Object.entries(themes).map(([id, t]) => (
            <button key={id} aria-pressed={id === theme} onClick={() => { setTheme(id); notify('Theme saved') }}>{t.label}</button>
          ))}
        </div>
        <div className="list-foot">
          <button className="btn ghost danger-text" onClick={() => setConfirm(true)}>Restore default shortcuts and commands</button>
        </div>
      </Panel>
      <Editor noun="Shortcut" items={shortcuts} fields={shortcutFields} make={makeShortcut} title="name" detail="url" onChange={setShortcuts} notify={notify} />
      <Editor noun="Command" items={commands} fields={commandFields} make={makeCommand} title="label" detail="value" onChange={setCommands} notify={notify} />
      {confirm && (
        <Confirm title="Restore defaults?" text="Your added and edited shortcuts and commands will be deleted." action="Restore"
          onClose={() => setConfirm(false)} onConfirm={() => { reset(); notify('Defaults restored') }} />
      )}
    </>
  )
}
