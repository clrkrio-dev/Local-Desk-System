import { createContext, useContext } from 'react'

/** Lets Panel know which sortable dashboard slot it belongs to. */
export const PanelIdContext = createContext(null)

/** Collapsed state shared by every panel on the dashboard. */
export const PanelStateContext = createContext(null)

export function usePanel() {
  const id = useContext(PanelIdContext)
  const state = useContext(PanelStateContext)
  const collapsed = Boolean(id && state?.collapsed.includes(id))
  const toggle = () => id && state?.toggle(id)

  function onHeaderClick(e) {
    if (!id || !state) return
    if (e.target.closest('button, a, input, textarea, label, details, summary, .drag-grip')) return
    toggle()
  }

  function onHeaderKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggle()
    }
  }

  return { id, collapsed, toggle, onHeaderClick, onHeaderKeyDown }
}
