import { useState } from 'react'
import ItemForm from '../components/ItemForm.jsx'
import { fromKey } from '../dates.js'
import { useStored } from '../hooks/useStored.js'
import { useRemote } from '../hooks/useRemote.js'
import Remote from './Remote.jsx'

const validName = /^[a-z\d](?:[a-z\d-]{0,38})$/i
const WEEKS = 53

/** Small GitHub profile beside the contribution heatmap. */
export default function GitHub() {
  const [user, setUser] = useStored('desk.github', '')
  const [editing, setEditing] = useState(false)
  const contribUrl = user ? `https://github-contributions-api.jogruber.de/v4/${user}?y=last` : null
  const contrib = useRemote(contribUrl)

  const days = contrib.data?.contributions || []
  const weeks = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  const months = weeks
    .map((week, w) => ({ w, date: fromKey(week[0].date) }))
    .filter((m, i, all) => i === 0 || m.date.getMonth() !== all[i - 1].date.getMonth())
  const total = contrib.data?.total?.lastYear ?? 0

  return (
    <>
      <div className="github-layout">
        <section className="github-main">
          <div className="github-head">
            <span className="github-id">
              {user && <img className="github-avatar" src={`https://github.com/${user}.png?size=80`} alt="" referrerPolicy="no-referrer" />}
              <h3 className="muted small">{user || 'GitHub'}</h3>
            </span>
            <button className="btn ghost" onClick={() => setEditing(true)}>{user ? 'Change' : 'Connect'}</button>
          </div>
          {!user ? (
            <p className="muted empty">Add a GitHub username to see your profile and contributions.</p>
          ) : (
            <p className="muted small count">{total} contributions in the last year</p>
          )}
        </section>
        {user && (
          <section className="github-heat">
            <h3 className="muted small">Contributions</h3>
            {contrib.data ? (
              <svg className="heat" viewBox={`0 0 ${WEEKS * 15} 124`} role="img" aria-label={`${total} GitHub contributions in the last year`}>
                {months.map((m) => <text key={m.w} x={m.w * 15} y="10">{m.date.toLocaleDateString([], { month: 'short' })}</text>)}
                {weeks.map((week, w) => week.map((d, day) => (
                  <rect key={d.date} x={w * 15} y={17 + day * 15} width="13" height="13" rx="3.2" className={`level-${d.level}`}>
                    <title>{`${d.date}: ${d.count} ${d.count === 1 ? 'contribution' : 'contributions'}`}</title>
                  </rect>
                )))}
              </svg>
            ) : <Remote state={contrib} />}
          </section>
        )}
      </div>
      {editing && (
        <ItemForm title="GitHub username" submit="Save" item={{ user }} fields={[{ name: 'user', label: 'Username' }]}
          make={(v) => (validName.test(v.user) ? { item: v.user } : { error: 'Enter a valid GitHub username.' })}
          onClose={() => setEditing(false)} onSave={(name) => { setUser(name); setEditing(false) }} />
      )}
    </>
  )
}
