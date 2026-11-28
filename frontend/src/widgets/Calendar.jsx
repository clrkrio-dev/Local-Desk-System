import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Panel from '../components/Panel.jsx'
import Tasks from '../components/Tasks.jsx'
import { dayKey, fromKey } from '../dates.js'

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function Calendar({ now, log, taskProps }) {
  const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))
  const [selected, setSelected] = useState(() => dayKey(now))
  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  const today = dayKey(now)

  function shift(step) {
    setCursor((old) => new Date(old.getFullYear(), old.getMonth() + step, 1))
  }

  const marked = (key) => (log[key] || 0) > 0 || taskProps.tasks.some((t) => (t.date || t.doneOn) === key)

  return (
    <Panel
      title="Calendar"
      className="area-tasks"
      action={
        <span className="calendar-nav">
          <button className="btn ghost" aria-label="Previous month" onClick={() => shift(-1)}><Icon name="left" size={18} /></button>
          <span className="muted small">{cursor.toLocaleDateString([], { month: 'long', year: 'numeric' })}</span>
          <button className="btn ghost" aria-label="Next month" onClick={() => shift(1)}><Icon name="right" size={18} /></button>
        </span>
      }
    >
      <div className="calendar-grid">
        {DOW.map((label, i) => <span className="calendar-dow" key={i}>{label}</span>)}
        {days.map((date) => {
          const key = dayKey(date)
          return (
            <button
              key={key}
              className={`calendar-day ${date.getMonth() !== month ? 'outside' : ''} ${key === today ? 'today' : ''} ${key === selected ? 'selected' : ''}`}
              onClick={() => setSelected(key)}
              aria-label={date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
              aria-pressed={key === selected}
            >
              {date.getDate()}
              {marked(key) && <span className="calendar-dot" />}
            </button>
          )
        })}
      </div>
      <div className="calendar-selected">
        <p className="muted small">{fromKey(selected).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <Tasks {...taskProps} day={selected} />
      </div>
    </Panel>
  )
}
