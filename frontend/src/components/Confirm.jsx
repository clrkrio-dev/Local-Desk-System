import Modal from './Modal.jsx'

export default function Confirm({ title, text, action, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="muted">{text}</p>
      <div className="actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn danger" onClick={() => { onConfirm(); onClose() }}>{action}</button>
      </div>
    </Modal>
  )
}
