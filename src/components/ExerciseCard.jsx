import { useState } from 'react'
import { ChevronDown, ChevronUp, Layers, Pencil, Timer, Trash2 } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { useTimer } from '../store/TimerContext.jsx'
import { muscleColor } from '../lib/analytics.js'
import SetLogger from './SetLogger.jsx'
import RenameModal from './SwapModal.jsx'
import { Tag } from './ui.jsx'

function useRest() {
  const { state } = useApp()
  const { start } = useTimer()
  return (entry) => {
    const secs = entry.size === 'big' ? state.settings.restBig : state.settings.restSmall
    start(secs, entry.name)
  }
}

function useSwapName(entryId, original) {
  const { state, dispatch } = useApp()
  const swapped = state.swaps[entryId]?.name
  return {
    name: swapped || original,
    isSwapped: Boolean(swapped),
    setSwap: (name) => dispatch({ type: 'SET_SWAP', entryId, name }),
    resetSwap: () => dispatch({ type: 'RESET_SWAP', entryId }),
  }
}

function useDeleteExercise(dayId) {
  const { dispatch } = useApp()
  return (id, isCustom) => {
    if (!confirm('¿Eliminar este ejercicio de la rutina de hoy?')) return
    dispatch({ type: 'DELETE_EXERCISE', dayId, id, isCustom })
  }
}

function useSetBlock(dayId) {
  const { dispatch } = useApp()
  return (entryId, blockId) => dispatch({ type: 'SET_BLOCK_OF', dayId, entryId, blockId: blockId || null })
}

function RestButton({ entry, onRest }) {
  return (
    <button
      onClick={() => onRest(entry)}
      className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[10.5px] font-bold text-muted active:scale-95"
      aria-label="Iniciar descanso"
    >
      <Timer size={13} />
      {entry.size === 'big' ? '2–2.5m' : '1.5m'}
    </button>
  )
}

function RenameButton({ onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-bold active:scale-95 ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
      }`}
      aria-label="Renombrar ejercicio"
    >
      <Pencil size={12} /> Renombrar
    </button>
  )
}

function DeleteButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="ml-auto flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[10.5px] font-bold text-muted active:scale-95"
      aria-label="Eliminar ejercicio"
    >
      <Trash2 size={13} /> Eliminar
    </button>
  )
}

function BlockPicker({ blockDefs, blockId, onChange }) {
  if (!blockDefs?.length) return null
  return (
    <label className="flex items-center gap-1 rounded-lg border border-line px-2 py-1.5 text-[10.5px] font-bold text-muted">
      <Layers size={12} />
      <select
        value={blockId || ''}
        onChange={(e) => onChange(e.target.value)}
        className="h-auto max-w-[92px] truncate border-0 bg-transparent p-0 text-[10.5px] font-bold text-muted focus:shadow-none"
        aria-label="Bloque de entrenamiento"
      >
        <option value="">General</option>
        {blockDefs.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </label>
  )
}

function ReorderBar({ isFirst, isLast, onUp, onDown }) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-line-soft bg-surface-2 px-1.5 py-1.5">
      <button
        onClick={onUp}
        disabled={isFirst}
        className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted disabled:opacity-30 active:scale-95"
        aria-label="Subir"
      >
        <ChevronUp size={14} />
      </button>
      <button
        onClick={onDown}
        disabled={isLast}
        className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted disabled:opacity-30 active:scale-95"
        aria-label="Bajar"
      >
        <ChevronDown size={14} />
      </button>
      <span className="ml-1 text-[10px] font-bold uppercase tracking-[.06em] text-faint">
        Mover
      </span>
    </div>
  )
}

export default function ExerciseCard({ date, dayId, exercise, index, controls, blockDefs, blockId }) {
  if (exercise.kind === 'superset') {
    return (
      <SupersetCard
        date={date}
        dayId={dayId}
        exercise={exercise}
        index={index}
        controls={controls}
        blockDefs={blockDefs}
        blockId={blockId}
      />
    )
  }
  return (
    <SingleCard
      date={date}
      dayId={dayId}
      exercise={exercise}
      index={index}
      controls={controls}
      blockDefs={blockDefs}
      blockId={blockId}
    />
  )
}

function SingleCard({ date, dayId, exercise, index, controls, blockDefs, blockId }) {
  const onRest = useRest()
  const swap = useSwapName(exercise.id, exercise.name)
  const onDelete = useDeleteExercise(dayId)
  const setBlock = useSetBlock(dayId)
  const [modal, setModal] = useState(false)
  const entry = { ...exercise, name: swap.name }
  const color = muscleColor(exercise.muscle)

  return (
    <li className="rounded-2xl border border-line bg-surface p-3.5 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} />}
      <div className="flex items-baseline gap-2.5">
        <span
          className="mono grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold tabnums text-white"
          style={{ background: color }}
        >
          {String(index).padStart(2, '0')}
        </span>
        <h3 className="flex-1 text-[14px] font-bold leading-tight tracking-[-.01em]">
          {entry.name}
        </h3>
      </div>

      {(exercise.tag || exercise.custom || swap.isSwapped) && (
        <div className="ml-[32px] mt-1.5 flex flex-wrap items-center gap-1.5">
          {exercise.tag && <Tag>{exercise.tag}</Tag>}
          {exercise.custom && <Tag tone="success">Agregado</Tag>}
          {swap.isSwapped && <Tag tone="muted">Renombrado</Tag>}
        </div>
      )}

      <div
        className="mt-2.5 ml-[32px] grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line-soft"
        style={{ background: 'color-mix(in srgb, ' + color + ' 22%, var(--line-soft))' }}
      >
        <Cell value={exercise.series} label="Series" />
        <Cell value={exercise.reps} label={exercise.metric === 'time' ? 'Tiempo' : 'Reps'} />
      </div>

      {exercise.cue && (
        <p
          className="mt-2.5 ml-[32px] border-l-2 pl-2.5 text-[11.5px] leading-snug text-muted"
          style={{ borderColor: color }}
        >
          {exercise.cue}
        </p>
      )}

      <div className="ml-[32px]">
        <SetLogger date={date} dayId={dayId} entry={entry} />
      </div>

      <div className="mt-2.5 ml-[32px] flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
        <RestButton entry={entry} onRest={onRest} />
        <RenameButton active={swap.isSwapped} onClick={() => setModal(true)} />
        <BlockPicker blockDefs={blockDefs} blockId={blockId} onChange={(v) => setBlock(exercise.id, v)} />
        <DeleteButton onClick={() => onDelete(exercise.id, Boolean(exercise.custom))} />
      </div>

      {modal && (
        <RenameModal
          entry={exercise}
          currentName={swap.name}
          isSwapped={swap.isSwapped}
          onClose={() => setModal(false)}
          onSave={swap.setSwap}
          onReset={swap.resetSwap}
        />
      )}
    </li>
  )
}

function SupersetCard({ date, dayId, exercise, index, controls, blockDefs, blockId }) {
  const onRest = useRest()
  const onDelete = useDeleteExercise(dayId)
  const setBlock = useSetBlock(dayId)
  return (
    <li className="rounded-2xl border-2 border-dashed border-accent-2 bg-surface p-3.5 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} />}
      <div className="flex flex-wrap items-baseline gap-2">
        <span
          className="mono grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold tabnums text-white"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
        >
          {String(index).padStart(2, '0')}
        </span>
        <span className="text-[9.5px] font-bold uppercase tracking-[.06em] text-accent-2">
          {exercise.label}
        </span>
        <span className="mono text-[9.5px] tracking-[.02em] text-muted">{exercise.rounds} vueltas</span>
      </div>

      {exercise.moves.map((move, i) => (
        <SupersetMove
          key={move.id}
          date={date}
          dayId={dayId}
          rounds={exercise.rounds}
          size={exercise.size}
          move={move}
          first={i === 0}
        />
      ))}

      {exercise.note && (
        <p className="mt-2.5 border-l-2 border-accent-2 pl-2.5 text-[10.5px] leading-snug text-muted">
          {exercise.note}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
        <RestButton entry={{ ...exercise, name: exercise.label }} onRest={onRest} />
        <BlockPicker blockDefs={blockDefs} blockId={blockId} onChange={(v) => setBlock(exercise.id, v)} />
        <DeleteButton onClick={() => onDelete(exercise.id, false)} />
      </div>
    </li>
  )
}

function SupersetMove({ date, dayId, rounds, size, move, first }) {
  const swap = useSwapName(move.id, move.name)
  const [modal, setModal] = useState(false)
  const entry = { id: move.id, name: swap.name, muscle: move.muscle, series: rounds, reps: move.reps, size }
  const original = { id: move.id, name: move.name, muscle: move.muscle }
  const color = muscleColor(move.muscle)

  return (
    <div className={`pt-2.5 ${first ? '' : 'mt-2.5 border-t border-line-soft'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold leading-tight">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
          {entry.name}
        </p>
        <span className="mono whitespace-nowrap text-[11px] font-bold tabnums" style={{ color }}>
          × {move.reps}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {swap.isSwapped && <Tag tone="muted">Renombrado</Tag>}
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-1 text-[10px] font-bold text-faint active:text-accent"
        >
          <Pencil size={10} /> renombrar
        </button>
      </div>
      <SetLogger date={date} dayId={dayId} entry={entry} />
      {modal && (
        <RenameModal
          entry={original}
          currentName={swap.name}
          isSwapped={swap.isSwapped}
          onClose={() => setModal(false)}
          onSave={swap.setSwap}
          onReset={swap.resetSwap}
        />
      )}
    </div>
  )
}

function Cell({ value, label }) {
  return (
    <div className="bg-surface px-2 py-2 text-center">
      <div className="mono text-[15px] font-extrabold leading-none tabnums">{value}</div>
      <div className="mt-1 text-[8px] font-bold uppercase tracking-[.08em] text-faint">
        {label}
      </div>
    </div>
  )
}
