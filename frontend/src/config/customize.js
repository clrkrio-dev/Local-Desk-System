// Appearance choices for the Customization panel.
export const ACCENTS = {
  blue: { label: 'Blue', accent: '#0a6cdb', soft: '#6fb2ff' },
  teal: { label: 'Teal', accent: '#0f9d8a', soft: '#5fd6c2' },
  violet: { label: 'Violet', accent: '#7b5ce0', soft: '#b99bff' },
  green: { label: 'Green', accent: '#2e9e4f', soft: '#7fe09a' },
  orange: { label: 'Orange', accent: '#d97018', soft: '#ffb26b' },
  pink: { label: 'Pink', accent: '#cf4d8a', soft: '#ff9bc5' },
}

export const DENSITIES = ['compact', 'comfortable', 'spacious']
export const LAYOUTS = ['grid', 'two', 'stack']

export const DEFAULTS = { accent: 'blue', density: 'comfortable', layout: 'grid' }

export function normalizeCustomize(custom) {
  const settings = { ...DEFAULTS, ...(custom || {}) }
  if (!ACCENTS[settings.accent]) settings.accent = DEFAULTS.accent
  if (!DENSITIES.includes(settings.density)) settings.density = DEFAULTS.density
  if (!LAYOUTS.includes(settings.layout)) settings.layout = DEFAULTS.layout
  return settings
}

export function applyCustomize(custom) {
  const settings = normalizeCustomize(custom)
  const root = document.documentElement
  const accent = ACCENTS[settings.accent]
  root.style.setProperty('--accent', accent.accent)
  root.style.setProperty('--accent-soft', accent.soft)
  root.dataset.density = settings.density
  root.dataset.layout = settings.layout
}
