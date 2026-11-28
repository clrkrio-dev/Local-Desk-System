import { MODES } from '../hooks/useTimer.js'
import Panel from './Panel.jsx'

const names = { focus: 'Focus', short: 'Short break', long: 'Long break' }
export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export default function Focus({ timer }) {
  const { mode, left, total, running, pick, toggle, reset } = timer
  return (
    <Panel title="Focus timer" className="area-focus">
      <div className="segmented">
        {Object.keys(MODES).map((m) => (
          <button key={m} aria-pressed={m === mode} onClick={() => pick(m)}>{names[m]}</button>
        ))}
      </div>
      <div className="time" role="timer">{clock(left)}</div>
      <div className="track"><div className="fill accent" style={{ transform: `scaleX(${1 - left / total})` }} /></div>
      <p className="muted small status" aria-live="polite">
        {left === 0 ? 'Time is up' : running ? 'Running' : left < total ? 'Paused' : 'Ready'}
      </p>
      <div className="actions">
        <button className="btn" onClick={reset}>Reset</button>
        <button className="btn primary" onClick={toggle}>{running ? 'Pause' : 'Start'}</button>
      </div>
    </Panel>
  )
}
