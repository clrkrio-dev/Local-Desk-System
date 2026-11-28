import Panel from './Panel.jsx'

const level = (v) => (v >= 90 ? ['bad', 'High'] : v >= 75 ? ['warn', 'Busy'] : ['ok', 'Normal'])

function Meter({ label, percent, text }) {
  if (percent === null || percent === undefined) {
    return <div className="meter"><div className="meter-top"><span>{label}</span><span className="muted">Unavailable</span></div></div>
  }
  const [tone, word] = level(percent)
  return (
    <div className="meter">
      <div className="meter-top">
        <span>{label}</span>
        <span><strong>{text}</strong> {tone !== 'ok' && <span className={`pill ${tone}`}>{word}</span>}</span>
      </div>
      <div className="track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
        <div className={`fill ${tone}`} style={{ transform: `scaleX(${Math.min(100, percent) / 100})` }} />
      </div>
    </div>
  )
}

function Graph({ values }) {
  const step = 300 / 29
  const points = values.map((v, i) => `${300 - (values.length - 1 - i) * step},${62 - v * 0.6}`).join(' ')
  return (
    <svg className="graph" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="CPU over the last minute">
      <path d="M0 17H300M0 32H300M0 47H300" className="gridline" />
      <polygon points={`${300 - (values.length - 1) * step},64 ${points} 300,64`} />
      <polyline points={points} />
    </svg>
  )
}

const uptime = (s) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`

export default function Monitor({ stats }) {
  const { data, history } = stats
  return (
    <Panel title="System" className="area-monitor" action={data && <span className="pill ok">Live</span>}>
      {!data ? (
        <p className="muted empty">
          No system readings. Run <code>python main.py</code> in the backend folder to share live stats with this iPad.
        </p>
      ) : (
        <>
          <Meter label="CPU" percent={data.cpu} text={`${Math.round(data.cpu)}%`} />
          <Graph values={history} />
          <Meter label="Memory" percent={(100 * data.memUsed) / data.memTotal} text={`${data.memUsed.toFixed(1)} / ${Math.round(data.memTotal)} GB`} />
          <Meter label="Disk" percent={data.disk} text={`${Math.round(data.disk)}%`} />
          <div className="line temp-line">
            <span>Laptop temp</span>
            <span>{typeof data.temp === 'number' ? `${data.temp}°C` : 'Unavailable'}</span>
          </div>
          <dl className="facts">
            <div><dt>Host</dt><dd>{data.host}</dd></div>
            <div><dt>Uptime</dt><dd>{uptime(data.uptime)}</dd></div>
          </dl>
        </>
      )}
    </Panel>
  )
}
