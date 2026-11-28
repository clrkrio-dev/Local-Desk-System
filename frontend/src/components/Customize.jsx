import Icon from './Icon.jsx'
import Panel from './Panel.jsx'
import { ACCENTS, DEFAULTS, DENSITIES, LAYOUTS } from '../config/customize.js'

const label = (word) => word[0].toUpperCase() + word.slice(1)

export default function Customize({ custom, setCustom }) {
  const settings = { ...DEFAULTS, ...custom }
  const keys = Object.keys(ACCENTS)

  const pick = (key, value) => setCustom({ ...settings, [key]: value })
  const shuffle = () => pick('accent', keys[Math.floor(Math.random() * keys.length)])

  return (
    <Panel title="Customization" className="area-customize">
      <div className="customize-left">
      <div className="customize-preview">
        <span className="preview-dot" />
        <span className="preview-text">Live preview</span>
        <button className="btn primary">Button</button>
        <span className="pill ok">Active</span>
      </div>
      <div className="preview-sample">
        <div className="row"><span className="box"><Icon name="check" size={18} /></span><span>Sample task</span></div>
        <div className="cards">
          <span className="card"><span className="tile blue"><Icon name="code" size={24} /></span><span className="card-name">App</span></span>
        </div>
      </div>
      </div>
      <div className="customize-right">
      <div className="customize-section">
        <div className="section-head">
          <h3 className="muted small">Color theme</h3>
          <button className="btn ghost" onClick={shuffle}>Shuffle</button>
        </div>
        <div className="swatches">
          {Object.entries(ACCENTS).map(([key, value]) => (
            <button key={key} className={`swatch ${settings.accent === key ? 'active' : ''}`}
              style={{ '--swatch': value.accent }} aria-label={`${value.label} theme`}
              aria-pressed={settings.accent === key} title={value.label} onClick={() => pick('accent', key)}>
              <Icon name="check" size={16} className="swatch-check" />
            </button>
          ))}
        </div>
      </div>
      <div className="customize-section">
        <h3 className="muted small">UI style</h3>
        <div className="segmented">
          {DENSITIES.map((value) => (
            <button key={value} aria-pressed={settings.density === value} onClick={() => pick('density', value)}>{label(value)}</button>
          ))}
        </div>
      </div>
      <div className="customize-section">
        <h3 className="muted small">Layout</h3>
        <div className="segmented">
          {LAYOUTS.map((value) => (
            <button key={value} aria-pressed={settings.layout === value} onClick={() => pick('layout', value)}>{label(value)}</button>
          ))}
        </div>
      </div>
      <div className="list-foot">
        <button className="btn ghost" onClick={() => setCustom(DEFAULTS)}>Reset to default</button>
      </div>
      </div>
    </Panel>
  )
}
