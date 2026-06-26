import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowUpDown,
  Bed,
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Plus,
  Sparkles,
} from 'lucide-react'
import { MUSCLES, dayBlocks } from '../data/routine.js'
import { useApp } from '../store/AppContext.jsx'
import { useRoutine } from '../hooks/useRoutine.js'
import { previousSession } from '../lib/analytics.js'
import { addDays, prettyDate, todayISO, weekdayName } from '../lib/calc.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import { Field, Segmented } from '../components/ui.jsx'

const STATUS_OPTS = [
  { value: 'Entreno', label: 'Entreno', icon: <Dumbbell size={12} /> },
  { value: 'Cardio', label: 'Cardio', icon: <Activity size={12} /> },
  { value: 'Rest', label: 'Rest', icon: <Bed size={12} /> },
]

export default function TrainingView() {
  const { state, dispatch } = useApp()
  const { days, dayById, weekdayMap } = useRoutine()
  const today = todayISO()
  const [date, setDate] = useState(today)
  const [dayId, setDayId] = useState(weekdayMap[new Date().getDay()] || days[0]?.id || 'd1')

  const day = dayById[dayId] || days[0]
  const session = state.logs[date]
  const status = session?.status || (day?.type === 'rest' ? 'Rest' : 'Entreno')

  const stepDate = (delta) => {
    const nd = addDays(date, delta)
    setDate(nd)
    const mapped = weekdayMap[new Date(nd + 'T00:00:00').getDay()]
    if (mapped) setDayId(mapped)
  }

  const prev = useMemo(
    () => previousSession(state.logs, dayId, date),
    [state.logs, dayId, date]
  )

  const autofill = () => {
    if (!prev?.sets) return
    const payload = {}
    for (const [entryId, sets] of Object.entries(prev.sets)) {
      payload[entryId] = sets
        .filter((s) => s && (s.weight !== '' || s.reps !== ''))
        .map((s) => ({ weight: s.weight ?? '', reps: s.reps ?? '', rpe: '' }))
      if (!payload[entryId].length) delete payload[entryId]
    }
    dispatch({ type: 'APPLY_AUTOFILL', date, dayId, sets: payload })
  }

  const isToday = date === today

  return (
    <div className="min-h-screen">
      <nav className="bar-blur safe-top sticky top-0 z-20 border-b border-line">
        <div className="no-scrollbar mx-auto flex max-w-app gap-0.5 overflow-x-auto px-2 py-1.5">
          {days.map((d) => {
            const active = d.id === dayId
            return (
              <button
                key={d.id}
                onClick={() => setDayId(d.id)}
                className={`min-w-[50px] flex-1 rounded-md px-1 py-1 text-center transition-colors ${
                  active ? 'bg-ink text-paper' : 'text-muted'
                } ${d.type === 'rest' && !active ? 'opacity-60' : ''}`}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[.04em]">
                  {d.dow}
                </span>
                <span
                  className={`block text-[8px] font-medium ${
                    active ? 'on-ink-soft' : 'text-faint'
                  }`}
                >
                  {d.short}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-app px-3">
        <div className="mt-3 mb-3 rounded-xl border border-line bg-surface p-2.5 shadow-card">
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              onClick={() => stepDate(-1)}
              className="grid h-8 w-8 place-items-center rounded-md border border-line text-muted active:scale-95"
              aria-label="Día anterior"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="text-center">
              <p className="text-[13px] font-semibold leading-tight">
                {weekdayName(date)} {isToday && <span className="text-accent">· Hoy</span>}
              </p>
              <p className="text-[10.5px] text-muted">{prettyDate(date)}</p>
            </div>
            <button
              onClick={() => stepDate(1)}
              className="grid h-8 w-8 place-items-center rounded-md border border-line text-muted active:scale-95"
              aria-label="Día siguiente"
            >
              <ChevronRight size={15} />
            </button>
          </div>
          <Segmented
            options={STATUS_OPTS}
            value={status}
            onChange={(v) => dispatch({ type: 'SET_STATUS', date, dayId, status: v })}
            size="sm"
          />
        </div>

        {day?.type === 'rest' ? (
          <RestDay day={day} />
        ) : (
          <LiftDay
            day={day}
            date={date}
            dayId={dayId}
            days={days}
            hasPrev={Boolean(prev)}
            prevDate={prev?.date}
            onAutofill={autofill}
          />
        )}

        <div className="mt-3">
          <textarea
            rows={2}
            value={session?.notes || ''}
            onChange={(e) =>
              dispatch({ type: 'SET_NOTES', date, dayId, notes: e.target.value })
            }
            placeholder="Notas de la sesión…"
            className="w-full resize-y p-2.5 text-[12px] leading-snug"
          />
        </div>

        <div className="pb-4" />
      </div>
    </div>
  )
}

function Aux({ tag, text }) {
  return (
    <div className="mb-2 flex items-start gap-2 rounded-lg border border-line bg-surface px-2.5 py-2">
      <span className="mt-px shrink-0 rounded bg-accent-soft px-1.5 py-[2px] text-[8px] font-semibold uppercase tracking-[.06em] text-accent">
        {tag}
      </span>
      <span className="text-[11px] leading-snug text-muted">{text}</span>
    </div>
  )
}

function LiftDay({ day, date, dayId, days, hasPrev, prevDate, onAutofill }) {
  const { state, dispatch } = useApp()
  const [reordering, setReordering] = useState(false)
  const custom = state.customExercises[dayId] || []
  const order = state.order[dayId]
  const blocks = useMemo(() => dayBlocks(day, custom, order), [day, custom, order])

  const move = (id, dir) => {
    const ids = blocks.map((b) => b.id)
    const i = ids.indexOf(id)
    const j = i + dir
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    dispatch({ type: 'SET_ORDER', dayId, ids })
  }

  return (
    <section className="animate-fade">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[.08em] text-accent">
          {day.num} · {day.short}
        </span>
      </div>
      <h2 className="text-[17px] font-bold leading-tight tracking-[-.01em]">{day.focus}</h2>
      <div className="my-3 h-px bg-line" />

      {hasPrev && !reordering && (
        <button
          onClick={onAutofill}
          className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-accent bg-accent-soft py-2 text-[11px] font-semibold text-accent active:scale-[.99]"
        >
          <Sparkles size={13} /> Autocompletar semana anterior
        </button>
      )}

      {day.mobility && !reordering && <Aux tag="Movilidad" text={day.mobility} />}

      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[.08em] text-faint">
          {blocks.length} ejercicios
        </span>
        <button
          onClick={() => setReordering((r) => !r)}
          className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold active:scale-95 ${
            reordering ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
          }`}
        >
          {reordering ? <Check size={12} /> : <ArrowUpDown size={12} />}
          {reordering ? 'Listo' : 'Reordenar'}
        </button>
      </div>

      <ul className="space-y-2">
        {blocks.map((ex, i) => (
          <ExerciseCard
            key={ex.id}
            date={date}
            dayId={dayId}
            exercise={ex}
            index={i + 1}
            days={days}
            controls={
              reordering
                ? {
                    reordering: true,
                    isFirst: i === 0,
                    isLast: i === blocks.length - 1,
                    onUp: () => move(ex.id, -1),
                    onDown: () => move(ex.id, +1),
                    onDelete: () => dispatch({ type: 'DELETE_CUSTOM_EXERCISE', dayId, id: ex.id }),
                  }
                : undefined
            }
          />
        ))}
      </ul>

      {!reordering && (
        <AddExercise onAdd={(ex) => dispatch({ type: 'ADD_CUSTOM_EXERCISE', dayId, exercise: ex })} />
      )}

      {day.cardio && !reordering && (
        <div className="mt-2 rounded-xl bg-ink p-3 text-paper">
          <p className="on-ink-soft mb-1 text-[8px] font-semibold uppercase tracking-[.08em]">
            {day.cardio.tag}
          </p>
          <p className="mb-1.5 text-[13px] font-semibold tracking-[-.01em]">{day.cardio.title}</p>
          <div className="flex flex-wrap gap-1">
            {day.cardio.meta.map((m) => (
              <span
                key={m}
                className="on-ink mono rounded-full border border-on-ink px-2 py-0.5 text-[10px]"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {day.stretch && !reordering && (
        <div className="mt-2">
          <Aux tag="Elongación" text={day.stretch} />
        </div>
      )}
    </section>
  )
}

const SIZE_OPTS = [
  { value: 'small', label: 'Chico' },
  { value: 'big', label: 'Grande' },
]

function AddExercise({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', muscle: 'hombros', series: '3', reps: '12', size: 'small' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = () => {
    const name = form.name.trim()
    if (!name) return
    onAdd({
      name,
      muscle: form.muscle,
      series: Math.max(1, parseInt(form.series, 10) || 3),
      reps: form.reps.trim() || '12',
      size: form.size,
    })
    setForm({ name: '', muscle: 'hombros', series: '3', reps: '12', size: 'small' })
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-[11px] font-semibold text-muted active:scale-[.99]"
      >
        <Plus size={13} /> Agregar ejercicio
      </button>
    )
  }

  return (
    <div className="mt-2 rounded-xl border border-line bg-surface p-3 shadow-card">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.1em] text-accent">
        Nuevo ejercicio
      </p>
      <div className="space-y-2">
        <Field label="Ejercicio">
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Ej. Elevaciones frontales"
            className="h-8 w-full px-2 text-[12px]"
            autoFocus
          />
        </Field>
        <Field label="Grupo muscular">
          <select
            value={form.muscle}
            onChange={(e) => set('muscle', e.target.value)}
            className="h-8 w-full px-2 text-[12px]"
          >
            {Object.entries(MUSCLES).map(([key, m]) => (
              <option key={key} value={key}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Series">
            <input
              inputMode="numeric"
              value={form.series}
              onChange={(e) => set('series', e.target.value)}
              className="mono h-8 w-full px-2 text-center text-[13px] tabnums"
            />
          </Field>
          <Field label="Reps">
            <input
              value={form.reps}
              onChange={(e) => set('reps', e.target.value)}
              placeholder="12"
              className="mono h-8 w-full px-2 text-center text-[13px] tabnums"
            />
          </Field>
        </div>
        <Field label="Descanso">
          <Segmented options={SIZE_OPTS} value={form.size} onChange={(v) => set('size', v)} size="sm" />
        </Field>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => setOpen(false)}
          className="flex-1 rounded-lg border border-line py-2 text-[12px] font-semibold text-muted active:scale-[.99]"
        >
          Cancelar
        </button>
        <button
          onClick={save}
          disabled={!form.name.trim()}
          className="flex-[2] rounded-lg bg-ink py-2 text-[12px] font-semibold text-paper active:scale-[.99] disabled:opacity-40"
        >
          Agregar
        </button>
      </div>
    </div>
  )
}

function RestDay({ day }) {
  return (
    <section className="animate-fade rounded-xl border border-dashed border-line bg-surface px-5 py-8 text-center">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[.08em] text-accent">
        {day.num} · {day.label}
      </span>
      <h2 className="mb-1.5 text-[18px] font-bold tracking-[-.01em]">{day.restTitle}</h2>
      <p className="text-[12px] text-muted">{day.restText}</p>
      <span className="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1.5 text-[10px] font-semibold text-accent">
        {day.restPill}
      </span>
    </section>
  )
}
