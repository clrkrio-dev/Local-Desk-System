import { useState } from 'react'
import Modal from './Modal.jsx'

export default function ItemForm({ title, submit, fields, item, make, onSave, onClose }) {
  const [error, setError] = useState('')

  function send(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const values = Object.fromEntries(fields.map((f) => [f.name, form.get(f.name).trim()]))
    const result = make(values, item)
    if (result.error) setError(result.error)
    else onSave(result.item)
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={send} noValidate>
        {fields.map(({ name, label, ...rest }) => (
          <label key={name}>{label}
            <input name={name} defaultValue={item?.[name]} autoComplete="off" autoCapitalize="none" autoCorrect="off" {...rest} />
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">{submit}</button>
        </div>
      </form>
    </Modal>
  )
}
