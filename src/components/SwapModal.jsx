import { useMemo, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { exerciseCatalog, MUSCLES } from '../data/routine.js'

export default function SwapModal({ entry, currentName, isSwapped, onClose, onSwap, onReset }) {
  const [custom, setCustom] = useState('')
  const catalog = useMemo(() => exerciseCatalog(), [])

  const sameMuscle = catalog.filter((c) => c.muscle === entry.muscle && c.name !== entry.name)
  const others = catalog.filter((c) => c.muscle !== entry.muscle)

  const apply = (name) => {
    const clean = name.trim()
    if (!clean) return
    onSwap(clean)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 max-h-[82vh] w-full max-w-app overflow-y-auto rounded-t-3xl border border-line bg-surface p-4 shadow-card sm:rounded-3xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-accent">
              Reemplazar ejercicio
            </p>
            <p className="mt-0.5 text-[13px] text-muted">
              El grupo <b className="text-ink">{MUSCLES[entry.muscle]?.label}</b> mantiene su
              continuidad estadística.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-muted"
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mb-3 flex gap-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Otro ejercicio (personalizado)…"
            className="h-10 flex-1 px-3 text-[14px]"
            onKeyDown={(e) => e.key === 'Enter' && apply(custom)}
          />
          <button
            onClick={() => apply(custom)}
            disabled={!custom.trim()}
            className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-paper disabled:opacity-40"
            aria-label="Usar personalizado"
          >
            <Check size={17} />
          </button>
        </div>

        {isSwapped && (
          <button
            onClick={() => {
              onReset()
              onClose()
            }}
            className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-[12px] font-semibold text-muted"
          >
            <RotateCcw size={13} /> Restaurar original ({entry.name})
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
    <div className="mb-1">
      <p className="mb-1.5 mt-3 text-[10px] font-semibold uppercase tracking-[.1em] text-faint">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map((it) => {
          const active = it.name === current
          return (
            <li key={it.name}>
              <button
                onClick={() => onPick(it.name)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-[13.5px] ${
                  active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink'
                }`}
              >
                <span className="leading-tight">{it.name}</span>
                {active && <Check size={15} className="shrink-0" />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
