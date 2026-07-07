import { useState } from 'react'
import { ChevronDown, ChevronUp, Repeat, Timer, Trash2 } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { useTimer } from '../store/TimerContext.jsx'
import SetLogger from './SetLogger.jsx'
import SwapModal from './SwapModal.jsx'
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

function RestButton({ entry, onRest }) {
  return (
    <button
      onClick={() => onRest(entry)}
      className="flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[10.5px] font-semibold text-muted active:scale-95"
      aria-label="Iniciar descanso"
    >
      <Timer size={13} />
      {entry.size === 'big' ? '2–2.5m' : '1.5m'}
    </button>
  )
}

function SwapButton({ onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[10.5px] font-semibold active:scale-95 ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
      }`}
      aria-label="Cambiar ejercicio"
    >
      <Repeat size={13} /> Cambiar
    </button>
  )
}

function DeleteButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="ml-auto flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[10.5px] font-semibold text-muted active:scale-95"
      aria-label="Eliminar ejercicio"
    >
      <Trash2 size={13} /> Eliminar
    </button>
  )
}

function ReorderBar({ isFirst, isLast, onUp, onDown }) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5 rounded-md border border-line-soft bg-paper px-1.5 py-1.5">
      <button
        onClick={onUp}
        disabled={isFirst}
        className="grid h-7 w-7 place-items-center rounded border border-line text-muted disabled:opacity-30 active:scale-95"
        aria-label="Subir"
      >
        <ChevronUp size={14} />
      </button>
      <button
        onClick={onDown}
        disabled={isLast}
        className="grid h-7 w-7 place-items-center rounded border border-line text-muted disabled:opacity-30 active:scale-95"
        aria-label="Bajar"
      >
        <ChevronDown size={14} />
      </button>
      <span className="ml-1 text-[10px] font-semibold uppercase tracking-[.06em] text-faint">
        Mover
      </span>
    </div>
  )
}

export default function ExerciseCard({ date, dayId, exercise, index, controls, days }) {
  if (exercise.kind === 'superset') {
    return <SupersetCard date={date} dayId={dayId} exercise={exercise} index={index} controls={controls} days={days} />
  }
  return <SingleCard date={date} dayId={dayId} exercise={exercise} index={index} controls={controls} days={days} />
}

function SingleCard({ date, dayId, exercise, index, controls, days }) {
  const onRest = useRest()
  const swap = useSwapName(exercise.id, exercise.name)
  const onDelete = useDeleteExercise(dayId)
  const [modal, setModal] = useState(false)
  const entry = { ...exercise, name: swap.name }

  return (
    <li className="rounded-xl border border-line bg-surface p-3.5 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} />}
      <div className="flex items-baseline gap-2">
        <span className="mono min-w-[16px] text-[11px] font-semibold tabnums text-faint">
          {String(index).padStart(2, '0')}
        </span>
        <h3 className="flex-1 text-[13.5px] font-semibold leading-tight tracking-[-.01em]">
          {entry.name}
        </h3>
      </div>

      {(exercise.tag || exercise.custom || swap.isSwapped) && (
        <div className="ml-[24px] mt-1.5 flex flex-wrap items-center gap-1.5">
          {exercise.tag && <Tag>{exercise.tag}</Tag>}
          {exercise.custom && <Tag>Agregado</Tag>}
          {swap.isSwapped && <Tag tone="muted">Modificado</Tag>}
        </div>
      )}

      <div className="mt-2.5 ml-[24px] grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line-soft bg-line-soft">
        <Cell value={exercise.series} label="Series" />
        <Cell value={exercise.reps} label={exercise.metric === 'time' ? 'Tiempo' : 'Reps'} />
      </div>

      {exercise.cue && (
        <p className="mt-2.5 ml-[24px] border-l-2 border-line pl-2.5 text-[11px] leading-snug text-muted">
          {exercise.cue}
        </p>
      )}

      <div className="ml-[24px]">
        <SetLogger date={date} dayId={dayId} entry={entry} />
      </div>

      <div className="mt-2.5 ml-[24px] flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
        <RestButton entry={entry} onRest={onRest} />
        <SwapButton active={swap.isSwapped} onClick={() => setModal(true)} />
        <DeleteButton onClick={() => onDelete(exercise.id, Boolean(exercise.custom))} />
      </div>

      {modal && (
        <SwapModal
          entry={exercise}
          currentName={swap.name}
          isSwapped={swap.isSwapped}
          onClose={() => setModal(false)}
          onSwap={swap.setSwap}
          onReset={swap.resetSwap}
          days={days}
        />
      )}
    </li>
  )
}

function SupersetCard({ date, dayId, exercise, index, controls, days }) {
  const onRest = useRest()
  const onDelete = useDeleteExercise(dayId)
  return (
    <li className="rounded-xl border border-dashed border-accent bg-surface p-3.5 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} />}
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="mono min-w-[16px] text-[11px] font-semibold tabnums text-faint">
          {String(index).padStart(2, '0')}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[.06em] text-accent">
          {exercise.label}
        </span>
        <span className="mono text-[9px] tracking-[.02em] text-muted">{exercise.rounds} vueltas</span>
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
          days={days}
        />
      ))}

      {exercise.note && (
        <p className="mt-2.5 border-l-2 border-line pl-2.5 text-[10px] leading-snug text-muted">
          {exercise.note}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
        <RestButton entry={{ ...exercise, name: exercise.label }} onRest={onRest} />
        <DeleteButton onClick={() => onDelete(exercise.id, false)} />
      </div>
    </li>
  )
}

function SupersetMove({ date, dayId, rounds, size, move, first, days }) {
  const swap = useSwapName(move.id, move.name)
  const [modal, setModal] = useState(false)
  const entry = { id: move.id, name: swap.name, muscle: move.muscle, series: rounds, reps: move.reps, size }
  const original = { id: move.id, name: move.name, muscle: move.muscle }

  return (
    <div className={`pt-2.5 ${first ? '' : 'mt-2.5 border-t border-line-soft'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[12.5px] font-medium leading-tight">{entry.name}</p>
        <span className="mono whitespace-nowrap text-[11px] tabnums text-accent">× {move.reps}</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {swap.isSwapped && <Tag tone="muted">Modificado</Tag>}
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-1 text-[10px] font-semibold text-faint active:text-accent"
        >
          <Repeat size={10} /> cambiar
        </button>
      </div>
      <SetLogger date={date} dayId={dayId} entry={entry} />
      {modal && (
        <SwapModal
          entry={original}
          currentName={swap.name}
          isSwapped={swap.isSwapped}
          onClose={() => setModal(false)}
          onSwap={swap.setSwap}
          onReset={swap.resetSwap}
          days={days}
        />
      )}
    </div>
  )
}

function Cell({ value, label }) {
  return (
    <div className="bg-surface px-2 py-2 text-center">
      <div className="mono text-[14.5px] font-medium leading-none tabnums">{value}</div>
      <div className="mt-1 text-[8px] font-medium uppercase tracking-[.08em] text-faint">
        {label}
      </div>
    </div>
  )
}
