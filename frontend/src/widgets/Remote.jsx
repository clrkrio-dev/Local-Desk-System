export default function Remote({ state }) {
  if (state.error) {
    return (
      <div className="empty" role="alert">
        <p>{state.error}</p>
        <button className="btn ghost" onClick={state.retry}>Try again</button>
      </div>
    )
  }
  return <p className="muted empty">Loading…</p>
}
