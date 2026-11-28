import { useState } from 'react'
import ItemForm from '../components/ItemForm.jsx'
import Panel from '../components/Panel.jsx'
import { fromKey } from '../dates.js'
import { useStored } from '../hooks/useStored.js'

const fields = [
  { name: 'label', label: 'Event', maxLength: 28, autoCapitalize: 'sentences' },
  { name: 'date', label: 'Date', type: 'date' },
]

export default function Countdown({ now, notify }) {
  const [saved, setSaved] = useStored('desk.countdown', null)
  const [editing, setEditing] = useState(false)
  const event = saved
  const left = event ? Math.max(0, fromKey(event.date) - now) : 0
  const minutes = Math.floor(left / 60000)

  return (
    <Panel title={event?.label || 'Countdown'} action={<button className="btn ghost" onClick={() => setEditing(true)}>{event ? 'Edit' : 'Set'}</button>}>
      {event ? (
        <div className="centered">
          <p className="big">{left ? `${Math.floor(minutes / 1440)}d ${Math.floor(minutes / 60) % 24}h ${minutes % 60}m` : 'Reached'}</p>
          <p className="muted">{fromKey(event.date).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
      ) : <p className="muted empty">Add an event to start a countdown.</p>}
      {editing && (
        <ItemForm title="Countdown" submit="Save" fields={fields} item={event || {}} onClose={() => setEditing(false)}
          make={(v) => (v.label && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? { item: v } : { error: 'Enter an event and a date.' })}
          onSave={(item) => { setSaved(item); setEditing(false); notify('Saved') }} />
      )}
    </Panel>
  )
}
