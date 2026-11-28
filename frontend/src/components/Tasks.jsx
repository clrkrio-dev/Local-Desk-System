import { useState } from 'react'
import { dayKey } from '../dates.js'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'

/** Task list body used inside the Calendar panel. */
export default function Tasks({ tasks, setTasks, notify, record, day }) {
  const [confirm, setConfirm] = useState(false)
  const visible = day ? tasks.filter((t) => (t.date || t.doneOn) === day) : tasks
  const done = visible.filter((t) => t.done).length

  function toggle(task) {
    const today = dayKey(new Date())
    // Unchecking removes the count from the day it was completed.
    if (!task.done) record(today, 1)
    else if (task.doneOn) record(task.doneOn, -1)
    setTasks(tasks.map((x) => (x.id === task.id ? { ...x, done: !x.done, doneOn: x.done ? undefined : today } : x)))
  }

  return (
    <>
      <ul className="rows scroll">
        {visible.map((t) => (
          <li key={t.id}>
            <label className={`row task ${t.done ? 'done' : ''}`}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span className="box"><Icon name="check" size={18} /></span>
              <span>{t.title}</span>
            </label>
          </li>
        ))}
      </ul>
      {done > 0 && (
        <div className="list-foot">
          <button className="btn ghost danger-text" onClick={() => setConfirm(true)}>Clear done ({done})</button>
        </div>
      )}
      {confirm && (
        <Modal title="Delete completed tasks?" onClose={() => setConfirm(false)}>
          <p className="muted">{done} completed {done === 1 ? 'task' : 'tasks'} will be deleted.</p>
          <div className="actions">
            <button className="btn" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn danger" onClick={() => { const ids = new Set(visible.filter((t) => t.done).map((t) => t.id)); setTasks(tasks.filter((t) => !ids.has(t.id))); setConfirm(false); notify('Removed') }}>Delete</button>
          </div>
        </Modal>
      )}
    </>
  )
}
