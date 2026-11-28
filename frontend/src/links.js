export const resolve = (url) => url.replace('{host}', window.location.hostname || 'localhost')

/** Returns a safe http(s) address, or null. Keeps the {host} placeholder. */
export function cleanUrl(input) {
  let url = input.trim()
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = `https://${url}`
  try {
    const parsed = new URL(url.replace('{host}', 'host.local'))
    if (!['http:', 'https:'].includes(parsed.protocol)) return null
    return url
  } catch {
    return null
  }
}

export const hostOf = (url) => url.replace(/^[a-z]+:\/\//i, '').split('/')[0].replace('{host}', 'local')
