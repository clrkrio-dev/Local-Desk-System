import { useState } from 'react'
import Confirm from '../components/Confirm.jsx'
import ItemForm from '../components/ItemForm.jsx'
import Panel from '../components/Panel.jsx'
import { dayKey, fromKey } from '../dates.js'
import { useStored } from '../hooks/useStored.js'

const fields = [
  { name: 'title', label: 'Title', maxLength: 40, autoCapitalize: 'sentences' },
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'start', label: 'Starts', type: 'time' },
  { name: 'end', label: 'Ends', type: 'time' },
]

function make(v) {
  if (!v.title || !v.date || !v.start || !v.end) return { error: 'Fill in all four fields.' }
  if (v.end <= v.start) return { error: 'The end time must be after the start time.' }
  return { item: { id: `m${Date.now()}`, ...v } }
}

export default function Agenda({ now, notify }) {
  const [events, setEvents] = useStored('desk.events', [])
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const today = dayKey(now)
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))

  return (
    <Panel title="Meetings" action={<button className="btn ghost" onClick={() => setAdding(true)}>Add</button>}>
      {upcoming.length === 0 && <p className="muted empty">No upcoming meetings.</p>}
      <ul className="rows tall">
        {upcoming.map((e, i) => (
          <li key={e.id}>
            {e.date !== upcoming[i - 1]?.date && (
              <h3 className="muted small">{e.date === today ? 'Today' : fromKey(e.date).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</h3>
            )}
            <div className="row event">
              <span><strong>{e.title}</strong><span className="muted small">{e.start} – {e.end}</span></span>
              <button className="btn ghost danger-text" aria-label={`Remove ${e.title}`} onClick={() => setRemoving(e)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      {adding && (
        <ItemForm title="Add meeting" submit="Add" fields={fields} item={{ date: today }} make={make}
          onClose={() => setAdding(false)} onSave={(item) => { setEvents([...events, item]); setAdding(false); notify('Added') }} />
      )}
      {removing && (
        <Confirm title={`Remove ${removing.title}?`} text="This meeting will be deleted from this iPad." action="Remove"
          onClose={() => setRemoving(null)} onConfirm={() => { setEvents(events.filter((e) => e.id !== removing.id)); notify('Removed') }} />
      )}
    </Panel>
  )
}
