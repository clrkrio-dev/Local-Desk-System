import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Panel from '../components/Panel.jsx'

/** Shows what is playing on the computer, plus its system volume. */
export default function Music() {
  const [track, setTrack] = useState(null)
  const [volume, setVolume] = useState({ level: null, muted: false })
  const [offline, setOffline] = useState(false)
  const refresh = useRef(() => {})

  useEffect(() => {
    let stopped = false
    async function load() {
      try {
        const res = await fetch('/api/now-playing')
        if (!res.ok) throw new Error()
        const json = await res.json()
        if (!stopped) {
          setTrack(json)
          setOffline(false)
        }
      } catch {
        if (!stopped) setOffline(true)
      }
      try {
        const res = await fetch('/api/volume')
        if (res.ok && !stopped) setVolume(await res.json())
      } catch {
        /* Volume is optional. */
      }
    }
    refresh.current = load
    load()
    const id = setInterval(load, 2000)
    return () => {
      stopped = true
      clearInterval(id)
    }
  }, [])

  async function control(action) {
    try {
      await fetch(`/api/now-playing/${action}`, { method: 'POST' })
      await refresh.current()
    } catch {
      setOffline(true)
    }
  }

  async function changeVolume(payload) {
    try {
      const res = await fetch('/api/volume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) setVolume(await res.json())
    } catch {
      setOffline(true)
    }
  }

  return (
    <Panel title="Now playing" className="area-music">
      {offline ? (
        <p className="muted empty">Start the backend to see music playing on your computer.</p>
      ) : !track?.title ? (
        <p className="muted empty">Nothing is playing right now.</p>
      ) : (
        <div className="music-player">
          {track.art && <img className="music-art" src={track.art} alt="" />}
          <div className="music-info">
            <strong>{track.title}</strong>
            <span className="muted small">{track.artist}{track.album ? ` · ${track.album}` : ''}</span>
            <span className="muted small">{track.source}{track.playing ? ' · Playing' : ' · Paused'}</span>
          </div>
          <div className="music-controls">
            <button className="icon-btn" aria-label="Previous" onClick={() => control('previous')}><Icon name="previous" size={20} /></button>
            <button className="icon-btn" aria-label={track.playing ? 'Pause' : 'Play'} onClick={() => control('toggle')}>
              <Icon name={track.playing ? 'pause' : 'play'} size={20} />
            </button>
            <button className="icon-btn" aria-label="Next" onClick={() => control('next')}><Icon name="next" size={20} /></button>
          </div>
        </div>
      )}
      {!offline && (
        <div className="music-volume">
          <button className="icon-btn" aria-label={volume.muted ? 'Unmute' : 'Mute'} onClick={() => changeVolume({ muted: !volume.muted })}>
            <Icon name={volume.muted ? 'muted' : 'volume'} size={20} />
          </button>
          <input type="range" min="0" max="100" value={volume.level ?? 0} aria-label="Volume"
            onChange={(e) => changeVolume({ level: Number(e.target.value) })} />
          <span className="muted small">{volume.level ?? 0}%</span>
        </div>
      )}
    </Panel>
  )
}
