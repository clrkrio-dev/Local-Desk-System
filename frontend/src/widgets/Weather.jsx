import { useState } from 'react'
import ItemForm from '../components/ItemForm.jsx'
import Panel from '../components/Panel.jsx'
import { useRemote } from '../hooks/useRemote.js'
import { useStored } from '../hooks/useStored.js'
import Remote from './Remote.jsx'

const describe = (c) =>
  c === 0 ? 'Clear' : c <= 2 ? 'Partly' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle'
    : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow' : 'Storm'

export default function Weather({ notify }) {
  const [place, setPlace] = useStored('desk.place', null)
  const [editing, setEditing] = useState(false)
  const [search, setSearch] = useState(null)
  const [missing, setMissing] = useState('')
  const weather = useRemote(place ? `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&hourly=temperature_2m,weather_code&forecast_hours=8&timezone=auto` : null)

  async function find(city) {
    setEditing(false)
    setMissing('')
    setSearch(city)
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`)
      if (!res.ok) throw new Error()
      const hit = (await res.json()).results?.[0]
      if (hit) {
        setPlace({ name: hit.name, lat: hit.latitude, lon: hit.longitude })
        notify('Saved')
      } else setMissing(`No place called “${city}” was found.`)
    } catch {
      setMissing('Could not search. Check your connection.')
    }
    setSearch(null)
  }

  const hours = weather.data?.hourly
  return (
    <Panel title="Weather" action={<button className="btn ghost" onClick={() => setEditing(true)}>{search ? 'Searching…' : place?.name || 'Add city'}</button>}>
      {missing && <p className="error-text" role="alert">{missing}</p>}
      {!place ? <p className="muted empty">Add a city to see the forecast.</p> : hours ? (
        <ul className="hours">
          {hours.time.map((t, i) => (
            <li key={t} className={i === 0 ? 'first' : ''}>
              <span className="muted small">{i === 0 ? 'Now' : t.slice(11, 16)}</span>
              <strong>{Math.round(hours.temperature_2m[i])}°C</strong>
              <span className="small">{describe(hours.weather_code[i])}</span>
            </li>
          ))}
        </ul>
      ) : <Remote state={weather} />}
      {hours && <a className="credit muted small" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo.com</a>}
      {editing && (
        <ItemForm title="Change city" submit="Search" fields={[{ name: 'city', label: 'City', autoCapitalize: 'words' }]}
          make={(v) => (v.city ? { item: v.city } : { error: 'Enter a city name.' })}
          onClose={() => setEditing(false)} onSave={find} />
      )}
    </Panel>
  )
}
