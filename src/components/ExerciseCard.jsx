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

function RestButton({ entry, onRest }) {
  return (
    <button
      onClick={() => onRest(entry)}
      className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-semibold text-muted active:scale-95"
      aria-label="Iniciar descanso"
    >
      <Timer size={14} />
      Descanso · <span className="mono tabnums">{entry.size === 'big' ? '2–2.5m' : '1.5m'}</span>
    </button>
  )
}

function SwapButton({ onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold active:scale-95 ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
      }`}
      aria-label="Cambiar ejercicio"
    >
      <Repeat size={14} /> Cambiar
    </button>
  )
}

function ReorderBar({ isFirst, isLast, isCustom, onUp, onDown, onDelete }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-line-soft bg-paper px-2 py-1.5">
      <div className="flex items-center gap-1">
        <button
          onClick={onUp}
          disabled={isFirst}
          className="grid h-8 w-8 place-items-center rounded-md border border-line text-muted disabled:opacity-30 active:scale-95"
          aria-label="Subir"
        >
          <ChevronUp size={16} />
        </button>
        <button
          onClick={onDown}
          disabled={isLast}
          className="grid h-8 w-8 place-items-center rounded-md border border-line text-muted disabled:opacity-30 active:scale-95"
          aria-label="Bajar"
        >
          <ChevronDown size={16} />
        </button>
        <span className="ml-1 text-[10px] font-semibold uppercase tracking-[.08em] text-faint">
          Mover
        </span>
      </div>
      {isCustom && (
        <button
          onClick={onDelete}
          className="flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[11px] font-semibold text-muted active:scale-95"
          aria-label="Eliminar ejercicio"
        >
          <Trash2 size={13} /> Quitar
        </button>
      )}
    </div>
  )
}

export default function ExerciseCard({ date, dayId, exercise, index, controls }) {
  if (exercise.kind === 'superset') {
    return <SupersetCard date={date} dayId={dayId} exercise={exercise} index={index} controls={controls} />
  }
  return <SingleCard date={date} dayId={dayId} exercise={exercise} index={index} controls={controls} />
}

function SingleCard({ date, dayId, exercise, index, controls }) {
  const onRest = useRest()
  const swap = useSwapName(exercise.id, exercise.name)
  const [modal, setModal] = useState(false)
  const entry = { ...exercise, name: swap.name }

  return (
    <li className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} isCustom={exercise.custom} />}
      <div className="flex items-baseline gap-3">
        <span className="mono min-w-[18px] pt-0.5 text-[12px] font-semibold tabnums text-faint">
          {String(index).padStart(2, '0')}
        </span>
        <h3 className="flex-1 text-[15.5px] font-semibold leading-tight tracking-[-.01em]">
          {entry.name}
        </h3>
      </div>

      <div className="ml-[29px] mt-2 flex flex-wrap items-center gap-2">
        {exercise.tag && <Tag>{exercise.tag}</Tag>}
        {exercise.custom && <Tag>Agregado</Tag>}
        {swap.isSwapped && <Tag tone="muted">Modificado</Tag>}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line-soft bg-line-soft">
        <Cell value={exercise.series} label="Series" />
        <Cell value={exercise.reps} label={exercise.metric === 'time' ? 'Tiempo' : 'Reps'} />
      </div>

      {exercise.cue && (
        <p className="mt-3 border-l-2 border-line pl-3 text-[12.5px] leading-snug text-muted">
          {exercise.cue}
        </p>
      )}

      <SetLogger date={date} dayId={dayId} entry={entry} />

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
        <RestButton entry={entry} onRest={onRest} />
        <SwapButton active={swap.isSwapped} onClick={() => setModal(true)} />
      </div>

      {modal && (
        <SwapModal
          entry={exercise}
          currentName={swap.name}
          isSwapped={swap.isSwapped}
          onClose={() => setModal(false)}
          onSwap={swap.setSwap}
          onReset={swap.resetSwap}
        />
      )}
    </li>
  )
}

function SupersetCard({ date, dayId, exercise, index, controls }) {
  const onRest = useRest()
  return (
    <li className="rounded-2xl border border-dashed border-accent bg-surface p-4 shadow-card">
      {controls?.reordering && <ReorderBar {...controls} isCustom={false} />}
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="mono min-w-[18px] text-[12px] font-semibold tabnums text-faint">
          {String(index).padStart(2, '0')}
        </span>
        <span className="text-[9.5px] font-semibold uppercase tracking-[.07em] text-accent">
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
        <p className="mt-3 border-l-2 border-line pl-3 text-[11.5px] leading-snug text-muted">
          {exercise.note}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
        <RestButton entry={{ ...exercise, name: exercise.label }} onRest={onRest} />
      </div>
    </li>
  )
}

function SupersetMove({ date, dayId, rounds, size, move, first }) {
  const swap = useSwapName(move.id, move.name)
  const [modal, setModal] = useState(false)
  const entry = { id: move.id, name: swap.name, muscle: move.muscle, series: rounds, reps: move.reps, size }
  const original = { id: move.id, name: move.name, muscle: move.muscle }

  return (
    <div className={`pt-3 ${first ? '' : 'mt-3 border-t border-line-soft'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[13.5px] font-medium leading-tight">{entry.name}</p>
        <span className="mono whitespace-nowrap text-[12.5px] tabnums text-accent">× {move.reps}</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {swap.isSwapped && <Tag tone="muted">Modificado</Tag>}
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-1 text-[11px] font-semibold text-faint active:text-accent"
        >
          <Repeat size={12} /> cambiar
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
        />
      )}
    </div>
  )
}

function Cell({ value, label }) {
  return (
    <div className="bg-surface px-2 py-2.5 text-center">
      <div className="mono text-[17px] font-medium leading-none tabnums">{value}</div>
      <div className="mt-1.5 text-[8.5px] font-medium uppercase tracking-[.1em] text-faint">
        {label}
      </div>
    </div>
  )
}
