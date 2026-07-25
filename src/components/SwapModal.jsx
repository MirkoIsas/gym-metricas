import { useEffect, useState } from 'react'
import { Check, Pencil, RotateCcw, X } from 'lucide-react'
import { MUSCLES } from '../data/routine.js'

/**
 * Renombrar un ejercicio: el usuario escribe directamente el nombre que
 * tiene en mente. Sin listas ni catálogo de ejercicios anteriores — solo
 * el campo de texto.
 */
export default function RenameModal({ entry, currentName, isSwapped, onClose, onSave, onReset }) {
  const [name, setName] = useState(currentName)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const save = () => {
    const clean = name.trim()
    if (!clean || clean === entry.name) {
      onClose()
      return
    }
    onSave(clean)
    onClose()
  }

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex items-end justify-center sm:items-center"
      style={{ height: '100dvh' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="animate-pop relative z-10 w-full max-w-app rounded-t-[24px] border border-line bg-surface p-4 shadow-glow sm:rounded-[24px]">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"
              style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
            >
              <Pencil size={16} />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.1em] text-accent">
                Renombrar ejercicio
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                Grupo <b className="text-ink">{MUSCLES[entry.muscle]?.label}</b>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-muted"
            aria-label="Cerrar"
          >
            <X size={15} />
          </button>
        </div>

        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.08em] text-faint">
          Escribí el nombre que tenés en mente
        </p>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Press militar con mancuernas"
          className="h-11 w-full px-3 text-[14px] font-medium"
          onKeyDown={(e) => e.key === 'Enter' && save()}
          onFocus={(e) => e.target.select()}
        />

        <div className="mt-3.5 flex gap-2">
          {isSwapped && (
            <button
              onClick={() => {
                onReset()
                onClose()
              }}
              className="flex items-center justify-center gap-1 rounded-xl border border-line px-3 py-3 text-[12px] font-bold text-muted active:scale-[.99]"
            >
              <RotateCcw size={13} /> Original
            </button>
          )}
          <button
            onClick={save}
            disabled={!name.trim()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-[13px] font-bold text-white active:scale-[.99] disabled:opacity-40"
            style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
          >
            <Check size={15} /> Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
