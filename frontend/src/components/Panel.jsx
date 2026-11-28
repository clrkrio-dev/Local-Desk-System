import { usePanel } from './PanelIdContext.js'
import Icon from './Icon.jsx'

export default function Panel({ title, action, className = '', children }) {
  const { id, collapsed, onHeaderClick, onHeaderKeyDown } = usePanel()
  return (
    <section className={`panel ${className} ${collapsed ? 'collapsed' : ''}`} data-panel={id || undefined}>
      <header className="panel-head" role={id ? 'button' : undefined} tabIndex={id ? 0 : undefined}
        aria-expanded={id ? !collapsed : undefined} onClick={onHeaderClick} onKeyDown={onHeaderKeyDown}>
        {id && <span className="drag-grip" title="Drag to reorder" aria-hidden="true"><Icon name="grip" size={18} /></span>}
        <h2>{title}</h2>
        {id && <span className="expand-chevron" aria-hidden="true"><Icon name="chevron" size={18} /></span>}
        {action}
      </header>
      {!collapsed && children}
    </section>
  )
}
