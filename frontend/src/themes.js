import { useEffect } from 'react'
import tahoe from './tahoe.css?inline'
import black from './black.css?inline'
import pro from './pro.css?inline'

export const themes = {
  black: { label: 'Black', css: [tahoe, black, pro] },
}

export function useTheme(name) {
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = (themes[name] || themes.black).css.join('\n')
    document.head.appendChild(style)
    return () => style.remove()
  }, [name])
}
