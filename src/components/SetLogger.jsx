import { Plus, Trash2 } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { best1RM, doneSets, exerciseVolume, fmtVolume, round1 } from '../lib/calc.js'

const RPE_OPTIONS = ['', 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]

export default function SetLogger({ date, dayId, entry }) {
  const { state, dispatch } = useApp()
  const session = state.logs[date]
  const sets = session?.sets?.[entry.id] || []
  const rows = Math.max(entry.series || 0, sets.length, 1)
  const isTime = entry.metric === 'time'

  const setField = (index, field, value) =>
    dispatch({ type: 'SET_SET', date, dayId, entryId: entry.id, index, field, value })

  const addRow = () => dispatch({ type: 'ADD_SET_ROW', date, dayId, entryId: entry.id })
  const removeRow = (index) =>
    dispatch({ type: 'REMOVE_SET_ROW', date, dayId, entryId: entry.id, index })

  const volume = exerciseVolume(sets)
  const e1rm = best1RM(sets)
  const done = doneSets(sets)

  return (
    <div className="mt-3">
      <div className="grid grid-cols-[20px_1fr_1fr_70px_26px] items-center gap-2 px-1 pb-1.5">
        <span className="text-[9px] font-semibold uppercase tracking-[.08em] text-faint">#</span>
        <span className="text-[9px] font-semibold uppercase tracking-[.08em] text-faint">
          {isTime ? 'Carga' : 'Peso kg'}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[.08em] text-faint">
          {isTime ? 'Seg' : 'Reps'}
        </span>
        <span className="text-center text-[9px] font-semibold uppercase tracking-[.08em] text-faint">
          RPE
        </span>
        <span />
      </div>

      {Array.from({ length: rows }).map((_, i) => {
        const s = sets[i] || {}
        const exists = i < sets.length
        return (
          <div
            key={i}
            className="grid grid-cols-[20px_1fr_1fr_70px_26px] items-center gap-2 py-1"
          >
            <span className="mono text-center text-[12px] text-faint tabnums">{i + 1}</span>
            <input
              inputMode="decimal"
              placeholder="–"
              value={s.weight ?? ''}
              onChange={(e) => setField(i, 'weight', e.target.value)}
              className="mono h-9 w-full px-2 text-center text-[14px] tabnums"
            />
            <input
              inputMode="numeric"
              placeholder={isTime ? '60' : '–'}
              value={s.reps ?? ''}
              onChange={(e) => setField(i, 'reps', e.target.value)}
              className="mono h-9 w-full px-2 text-center text-[14px] tabnums"
            />
            <select
              value={s.rpe ?? ''}
              onChange={(e) => setField(i, 'rpe', e.target.value)}
              className="mono h-9 w-full px-1 text-center text-[13px] tabnums text-muted"
            >
              {RPE_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o === '' ? '–' : o}
                </option>
              ))}
            </select>
            {exists ? (
              <button
                onClick={() => removeRow(i)}
                className="grid h-8 w-[26px] place-items-center rounded-md text-faint active:text-accent"
                aria-label="Quitar serie"
              >
                <Trash2 size={14} />
              </button>
            ) : (
              <span />
            )}
          </div>
        )
      })}

      <div className="mt-2 flex items-center justify-between gap-3">
        <button
          onClick={addRow}
          className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-semibold text-muted active:scale-95"
        >
          <Plus size={13} /> Serie
        </button>
        <div className="flex items-center gap-4">
          <Metric label="Volumen" value={`${fmtVolume(volume)}`} unit="kg" />
          <Metric label="1RM est." value={e1rm > 0 ? round1(e1rm) : '–'} unit={e1rm > 0 ? 'kg' : ''} />
          <Metric label="Hechas" value={`${done}/${entry.series || rows}`} />
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value, unit }) {
  return (
    <div className="text-right">
      <div className="mono text-[14px] font-medium leading-none tabnums">
        {value}
        {unit && <span className="ml-0.5 text-[10px] text-faint">{unit}</span>}
      </div>
      <div className="mt-1 text-[8.5px] font-semibold uppercase tracking-[.08em] text-faint">
        {label}
      </div>
    </div>
  )
}
