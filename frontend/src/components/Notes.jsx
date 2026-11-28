import { useStored } from '../hooks/useStored.js'
import Panel from './Panel.jsx'

export default function Notes() {
  const [note, setNote] = useStored('desk.note', '')
  return (
    <Panel title="Scratchpad" className="area-notes">
      <textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Scratchpad"
        placeholder="Ideas, bugs, snippets…" />
    </Panel>
  )
}
