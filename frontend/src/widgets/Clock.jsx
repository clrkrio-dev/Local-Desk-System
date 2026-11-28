import { usePanel } from '../components/PanelIdContext.js'
import Icon from '../components/Icon.jsx'

export default function Clock({ now }) {
  const { id, collapsed, onHeaderClick, onHeaderKeyDown } = usePanel()
  return (
    <section className={`panel clock ${collapsed ? 'collapsed' : ''}`} data-panel={id || undefined}>
      <header className="panel-head" role={id ? 'button' : undefined} tabIndex={id ? 0 : undefined}
        aria-expanded={id ? !collapsed : undefined} onClick={onHeaderClick} onKeyDown={onHeaderKeyDown}>
        {id && <span className="drag-grip" title="Drag to reorder" aria-hidden="true"><Icon name="grip" size={18} /></span>}
        <h2>Clock</h2>
        {id && <span className="expand-chevron" aria-hidden="true"><Icon name="chevron" size={18} /></span>}
      </header>
      {!collapsed && (
        <>
          <time className="big">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time>
          <p className="muted">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </>
      )}
    </section>
  )
}
