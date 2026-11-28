import Panel from '../components/Panel.jsx'
import { dayKey } from '../dates.js'
import GitHub from './GitHub.jsx'

const WEEKS = 53

export default function Activity({ log, now }) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - (WEEKS - 1) * 7)
  let total = 0
  for (let i = 0; i < WEEKS * 7; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    if (date > now) break
    total += log[dayKey(date)] || 0
  }

  return (
    <Panel title="Your activity" className="wide" action={<span className="muted small">{total} done in the past year</span>}>
      <GitHub />
    </Panel>
  )
}
