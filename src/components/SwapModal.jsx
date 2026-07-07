import { useEffect, useMemo, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { exerciseCatalog, MUSCLES } from '../data/routine.js'

export default function SwapModal({ entry, currentName, isSwapped, onClose, onSwap, onReset, days }) {
  const [custom, setCustom] = useState('')
  const catalog = useMemo(() => exerciseCatalog(days), [days])

  // Bloquea el scroll del fondo mientras el modal esta abierto (evita que
  // en mobile el sheet quede fuera del viewport visible por el scroll de la pagina).
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const sameMuscle = catalog.filter((c) => c.muscle === entry.muscle && c.name !== entry.name)
  const others = catalog.filter((c) => c.muscle !== entry.muscle)

  const apply = (name) => {
    const clean = name.trim()
    if (!clean) return
    onSwap(clean)
    onClose()
  }

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex items-end justify-center sm:items-center"
      style={{ height: '100dvh' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 max-h-[82dvh] w-full max-w-app overflow-y-auto rounded-t-2xl border border-line bg-surface p-3.5 shadow-card sm:rounded-2xl">
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[.1em] text-accent">
              Reemplazar ejercicio
            </p>
            <p className="mt-0.5 text-[12px] text-muted">
              Grupo <b className="text-ink">{MUSCLES[entry.muscle]?.label}</b>
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line text-muted"
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
        </div>

        <div className="mb-2.5 flex gap-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Otro ejercicio…"
            className="h-9 flex-1 px-2.5 text-[13px]"
            onKeyDown={(e) => e.key === 'Enter' && apply(custom)}
          />
          <button
            onClick={() => apply(custom)}
            disabled={!custom.trim()}
            className="grid h-9 w-9 place-items-center rounded-md bg-ink text-paper disabled:opacity-40"
            aria-label="Usar personalizado"
          >
            <Check size={15} />
          </button>
        </div>

        {isSwapped && (
          <button
            onClick={() => { onReset(); onClose() }}
            className="mb-2.5 flex w-full items-center justify-center gap-1 rounded-md border border-line py-2 text-[11px] font-semibold text-muted"
          >
            <RotateCcw size={11} /> Restaurar original
          </button>
        )}

        <SwapGroup title={`Mismo grupo · ${MUSCLES[entry.muscle]?.label}`} items={sameMuscle} current={currentName} onPick={apply} />
        <SwapGroup title="Otros ejercicios" items={others} current={currentName} onPick={apply} />
      </div>
    </div>
  )
}

function SwapGroup({ title, items, current, onPick }) {
  if (!items.length) return null
  return (
    <div className="mb-1.5">
      <p className="mb-1.5 mt-3 text-[9px] font-semibold uppercase tracking-[.08em] text-faint">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map((it) => {
          const active = it.name === current
          return (
            <li key={it.name}>
              <button
                onClick={() => onPick(it.name)}
                className={`flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left text-[12.5px] ${
                  active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink'
                }`}
              >
                <span className="leading-tight">{it.name}</span>
                {active && <Check size={13} className="shrink-0" />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
