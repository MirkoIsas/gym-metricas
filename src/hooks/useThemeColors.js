import { useEffect, useState } from 'react'

const VARS = [
  '--paper',
  '--surface',
  '--ink',
  '--muted',
  '--faint',
  '--line',
  '--line-soft',
  '--accent',
  '--accent-2',
  '--accent-3',
  '--success',
  '--danger',
]

function readColors() {
  if (typeof window === 'undefined') return {}
  const cs = getComputedStyle(document.documentElement)
  const out = {}
  for (const v of VARS) out[v.replace('--', '')] = cs.getPropertyValue(v).trim()
  return out
}

/**
 * Resuelve las variables CSS de tema a valores concretos (hex/rgb) para
 * pasarlos a Recharts, que no admite var() en atributos SVG. Se actualiza
 * cuando cambia el tema del sistema o el data-theme manual.
 */
export function useThemeColors() {
  const [colors, setColors] = useState(readColors)

  useEffect(() => {
    const update = () => setColors(readColors())
    update()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener?.('change', update)
    const mo = new MutationObserver(update)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      mq.removeEventListener?.('change', update)
      mo.disconnect()
    }
  }, [])

  return colors
}
