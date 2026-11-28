const paths = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  pulse: 'M3 12h4l3-8 4 16 3-8h4',
  check: 'M5 12l5 5 9-10',
  branch: 'M6 3v12M6 21a3 3 0 100-6 3 3 0 000 6zM18 9a3 3 0 100-6 3 3 0 000 6zM18 9c0 6-6 6-12 6',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4',
  book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M8 15h8',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5',
  link: 'M10 14l4-4M8 12l-3 3a3 3 0 004 4l3-3M16 12l3-3a3 3 0 00-4-4l-3 3',
  plus: 'M12 5v14M5 12h14',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 10a3 3 0 100-6 3 3 0 000 6zM8 20a3 3 0 100-6 3 3 0 000 6z',
  calendar: 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',
  close: 'M6 6l12 12M18 6L6 18',
  expand: 'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5',
  compress: 'M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3',
  grip: 'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',
  chevron: 'M6 9l6 6 6-6',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  previous: 'M18 5L8 12l10 7zM6 5v14',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
  next: 'M6 5l10 7-10 7zM18 5v14',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  music: 'M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z',
  chat: 'M4 5h16v12H8l-4 4z',
  note: 'M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h5',
  volume: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19 6a8 8 0 010 12',
  muted: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
  sliders: 'M4 7h16M4 12h16M4 17h16M9 5v4M15 10v4M8 15v4',
  auto: 'M4 4h16v16H4zM4 9h16M4 14h16',
  lock: 'M6 10V7a6 6 0 0112 0v3M5 10h14v11H5zM12 15v2',
}

export default function Icon({ name, size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] || paths.link} />
    </svg>
  )
}
