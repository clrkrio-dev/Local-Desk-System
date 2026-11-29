import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Customize from './components/Customize.jsx'
import Icon from './components/Icon.jsx'
import { applyCustomize, DEFAULTS, normalizeCustomize } from './config/customize.js'
import { PanelIdContext, PanelStateContext } from './components/PanelIdContext.js'
import Monitor from './components/Monitor.jsx'
import Pairing from './components/Pairing.jsx'
import Settings from './components/Settings.jsx'
import Shortcuts from './components/Shortcuts.jsx'
import { dayKey } from './dates.js'
import { commands as defaultCommands, shortcuts as defaultShortcuts } from './config.js'
import { useAuth } from './hooks/useAuth.js'
import { useSession } from './hooks/useSession.js'
import { useStats } from './hooks/useStats.js'
import { canStore, useStored } from './hooks/useStored.js'
import { useTimer } from './hooks/useTimer.js'
import { useTheme } from './themes.js'
import Activity from './widgets/Activity.jsx'
import Calendar from './widgets/Calendar.jsx'
import Music from './widgets/Music.jsx'
import Weather from './widgets/Weather.jsx'

const PANEL_IDS = ['tasks', 'shortcuts', 'weather', 'system', 'activity', 'music']
const EMPTY_ORDER = []

function readRoute() {
  const hash = window.location.hash.slice(1)
  return ['fullscreen', 'customize', 'settings'].includes(hash) ? hash : 'main'
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

function Summary({ now, open }) {
  const hour = now.getHours()
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  return (
    <header className="summary">
      <h2>Good {part}</h2>
      <p>{open === 0 ? 'No open tasks' : `${open} open ${open === 1 ? 'task' : 'tasks'}`}</p>
    </header>
  )
}

// Shortcuts added in earlier versions of Local Desk are carried over.
function earlierShortcuts() {
  try {
    return JSON.parse(localStorage.getItem('desk.shortcuts')) || []
  } catch {
    return []
  }
}

function Desk({ auth }) {
  const [custom, setCustom] = useStored('desk.customize', DEFAULTS)
  const [route, setRoute] = useState(readRoute)
  const [toast, setToast] = useState('')
  const [theme, setTheme] = useStored('desk.theme', 'black')
  const [tasks, setTasks] = useStored('desk.tasks', [])
  // null means "not edited yet", so changes to config.js still show up.
  const [savedShortcuts, setShortcuts] = useStored('desk.shortcutList', null)
  const [savedCommands, setCommands] = useStored('desk.commandList', null)
  const [savedOrder, setOrder] = useStored('desk.panelOrder', PANEL_IDS)
  const [collapsed, setCollapsed] = useStored('desk.collapsedPanels', [])
  const [earlier, setEarlier] = useState(earlierShortcuts)
  const stored = Array.isArray(savedOrder) ? savedOrder : EMPTY_ORDER
  const order = useMemo(
    () => [...stored.filter((id) => PANEL_IDS.includes(id)), ...PANEL_IDS.filter((id) => !stored.includes(id))],
    [stored],
  )

  const togglePanel = useCallback((id) => {
    setCollapsed((old) => {
      const list = Array.isArray(old) ? old : []
      return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    })
  }, [setCollapsed])
  const panelState = useMemo(() => ({
    collapsed: Array.isArray(collapsed) ? collapsed : [],
    toggle: togglePanel,
  }), [collapsed, togglePanel])
  const shortcuts = savedShortcuts || [...defaultShortcuts, ...earlier]
  const commands = savedCommands || defaultCommands
  const stats = useStats()
  const session = useSession()
  const timer = useTimer()
  const now = useNow()
  useTheme(theme)

  useEffect(() => {
    const normalized = normalizeCustomize(custom)
    applyCustomize(normalized)
    if (Object.keys(normalized).some((key) => normalized[key] !== custom?.[key])) setCustom(normalized)
  }, [custom, setCustom])

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const toastTimer = useRef()
  const drag = useRef(null)
  const positions = useRef(null)
  const flip = useRef(false)
  const notify = useCallback((message) => {
    setToast(canStore ? message : `${message}. This browser will forget it on reload.`)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2200)
  }, [])

  // Completed work per day, shown in the activity grid.
  const [log, setLog] = useStored('desk.activity', {})
  const record = useCallback((day, delta) => {
    setLog((old) => ({ ...old, [day]: Math.max(0, (old[day] || 0) + delta) }))
  }, [setLog])
  useEffect(() => {
    if (timer.left === 0 && timer.mode === 'focus') record(dayKey(new Date()), 1)
  }, [timer.left, timer.mode, record])
  const taskProps = { tasks, setTasks, notify, record }

  // Animate panels from their old positions to the new ones after a drop.
  useLayoutEffect(() => {
    if (!flip.current) return
    flip.current = false
    const before = positions.current
    positions.current = null
    if (!before) return
    document.querySelectorAll('[data-panel]').forEach((el) => {
      const old = before.get(el.dataset.panel)
      if (!old) return
      const now = el.getBoundingClientRect()
      const dx = old.left - now.left
      const dy = old.top - now.top
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
          { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
      }
    })
  }, [order])

  function startDrag(e) {
    const grip = e.target.closest?.('.drag-grip')
    if (!grip) return
    const panel = grip.closest('[data-panel]')
    if (!panel) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: panel.dataset.panel, pointerId: e.pointerId, x: e.clientX, y: e.clientY, panel }
    panel.classList.add('dragging')
    document.body.classList.add('is-dragging')
  }

  function clearDrop(el) {
    el?.classList.remove('drop-before', 'drop-after', 'drop-left', 'drop-right')
  }

  function moveDrag(e) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointerId) return
    // The dragged panel follows the pointer; other panels only move on drop.
    d.panel.style.transform = `translate(${e.clientX - d.x}px, ${e.clientY - d.y}px)`

    let over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-panel]')
    if (over === d.panel) over = null
    // In the gaps between panels, fall back to the nearest one.
    if (!over) {
      let best = null
      let distance = 180
      document.querySelectorAll('[data-panel]').forEach((el) => {
        if (el === d.panel) return
        const r = el.getBoundingClientRect()
        const gap = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
        if (gap < distance) { distance = gap; best = el }
      })
      over = best
    }

    if (d.over && d.over !== over) clearDrop(d.over)
    clearDrop(over)
    d.over = null
    if (!over) return

    const r = over.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const after = horizontal ? dx > 0 : dy > 0
    over.classList.add(horizontal ? (after ? 'drop-right' : 'drop-left') : (after ? 'drop-after' : 'drop-before'))
    d.over = over
    d.after = after
  }

  function endDrag(e) {
    const d = drag.current
    if (!d || (e.pointerId !== undefined && e.pointerId !== d.pointerId)) return
    d.panel.style.transform = ''
    d.panel.classList.remove('dragging')
    document.body.classList.remove('is-dragging')
    clearDrop(d.over)
    const target = d.over?.dataset.panel
    drag.current = null
    if (!target || target === d.id) return

    positions.current = new Map()
    document.querySelectorAll('[data-panel]').forEach((el) => positions.current.set(el.dataset.panel, el.getBoundingClientRect()))
    flip.current = true
    setOrder((old) => {
      const next = (Array.isArray(old) ? old : []).filter((id) => PANEL_IDS.includes(id) && id !== d.id)
      const index = next.indexOf(target)
      if (index < 0) {
        flip.current = false
        return old
      }
      next.splice(d.after ? index + 1 : index, 0, d.id)
      next.push(...PANEL_IDS.filter((id) => !next.includes(id)))
      return next
    })
  }

  const panels = {
    tasks: <Calendar now={now} log={log} taskProps={taskProps} />,
    shortcuts: <Shortcuts items={shortcuts} onManage={() => { window.location.hash = 'settings' }} onAdd={(item) => { setShortcuts([...shortcuts, item]); notify('Added') }} notify={notify} />,
    weather: <Weather notify={notify} />,
    system: <Monitor stats={stats} />,
    activity: <Activity log={log} now={now} />,
    music: <Music />,
  }

  const openFull = () => { window.location.hash = 'fullscreen' }
  const closeFull = () => { window.location.hash = '' }

  const board = (
      <main className={`board fade ${route === 'fullscreen' ? 'full' : ''}`} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        <PanelStateContext.Provider value={panelState}>
        <h1 className="sr-only">Local Desk dashboard</h1>

        <Summary now={now} open={tasks.filter((t) => !t.done).length} />
        {order.map((id) => (
          <PanelIdContext.Provider key={id} value={id}>{panels[id]}</PanelIdContext.Provider>
        ))}
        </PanelStateContext.Provider>
      </main>
  )

  const status = <div role="status">{toast && <div className="toast">{toast}</div>}</div>

  if (route !== 'main') {
    if (route === 'fullscreen') {
      return (
        <>
          {board}
          <button className="btn full-exit" onClick={closeFull}><Icon name="compress" /><span className="full-exit-label">Exit</span></button>
          {status}
        </>
      )
    }
    return (
      <>
        <main className={`subpage ${route}`}>
          <header className="subpage-bar">
            <button className="btn ghost" onClick={closeFull}><Icon name="left" size={18} /> Desk</button>
            <h2>{route === 'customize' ? 'Customization' : 'Settings'}</h2>
          </header>
          {route === 'customize' ? (
            <Customize custom={custom} setCustom={setCustom} />
          ) : (
            <Settings theme={theme} setTheme={setTheme} shortcuts={shortcuts} setShortcuts={setShortcuts}
              commands={commands} setCommands={setCommands} notify={notify} auth={auth} session={session}
              reset={() => {
                setShortcuts(null)
                setCommands(null)
                setEarlier([])
                try { localStorage.removeItem('desk.shortcuts') } catch { /* nothing stored */ }
              }} />
          )}
        </main>
        {status}
      </>
    )
  }

  return (
    <>
      <header className="menubar">
        <div className="menu-right">
          <time dateTime={now.toISOString()}>
            {now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}{'  '}
            {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </time>
          <button className="icon-btn" aria-label="Open full screen dashboard" onClick={openFull}>
            <Icon name="expand" />
          </button>
          <button className="icon-btn" aria-label="Customize" aria-pressed={route === 'customize'} onClick={() => { window.location.hash = 'customize' }}>
            <Icon name="sliders" />
          </button>
          <button className="icon-btn" aria-label="Settings" aria-pressed={route === 'settings'} onClick={() => { window.location.hash = 'settings' }}>
            <Icon name="gear" />
          </button>
        </div>
      </header>
      {board}
      {status}
    </>
  )
}

export default function App() {
  const auth = useAuth()
  if (auth.status === 'checking') {
    return <main className="pair-gate"><p className="muted">Checking this device…</p></main>
  }
  if (auth.status === 'required') {
    return <Pairing onPaired={auth.paired} />
  }
  return <Desk auth={auth} />
}
