import { useMemo, useState } from 'react'
import { Activity, Bed, ChevronLeft, ChevronRight, Dumbbell, Sparkles } from 'lucide-react'
import { DAYS, DAY_BY_ID, RULES, WEEKDAY_MAP } from '../data/routine.js'
import { useApp } from '../store/AppContext.jsx'
import { previousSession } from '../lib/analytics.js'
import { addDays, prettyDate, todayISO, weekdayName } from '../lib/calc.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import { Segmented } from '../components/ui.jsx'

const STATUS_OPTS = [
  { value: 'Entreno', label: 'Entreno', icon: <Dumbbell size={14} /> },
  { value: 'Cardio', label: 'Cardio', icon: <Activity size={14} /> },
  { value: 'Rest', label: 'Rest', icon: <Bed size={14} /> },
]

export default function TrainingView() {
  const { state, dispatch } = useApp()
  const today = todayISO()
  const [date, setDate] = useState(today)
  const [dayId, setDayId] = useState(WEEKDAY_MAP[new Date().getDay()] || 'd1')

  const day = DAY_BY_ID[dayId]
  const session = state.logs[date]
  const status = session?.status || (day.type === 'rest' ? 'Rest' : 'Entreno')

  const stepDate = (delta) => {
    const nd = addDays(date, delta)
    setDate(nd)
    const mapped = WEEKDAY_MAP[new Date(nd + 'T00:00:00').getDay()]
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
      {/* Tabs de dias (sticky) */}
      <nav className="bar-blur safe-top sticky top-0 z-20 border-b border-line">
        <div className="no-scrollbar mx-auto flex max-w-app gap-1 overflow-x-auto px-3 py-2">
          {DAYS.map((d) => {
            const active = d.id === dayId
            return (
              <button
                key={d.id}
                onClick={() => setDayId(d.id)}
                className={`min-w-[58px] flex-1 rounded-lg px-1 py-1.5 text-center transition-colors ${
                  active ? 'bg-ink text-paper' : 'text-muted'
                } ${d.type === 'rest' && !active ? 'opacity-60' : ''}`}
              >
                <span className="block text-[11px] font-semibold uppercase tracking-[.06em]">
                  {d.dow}
                </span>
                <span
                  className={`mt-0.5 block text-[9px] font-medium tracking-[.02em] ${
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

      <div className="mx-auto max-w-app px-4">
        {/* Header */}
        <header className="pb-3 pt-6">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.16em] text-accent">
            Plan de hipertrofia
          </p>
          <h1 className="mb-3 text-[26px] font-bold leading-[1.1] tracking-[-.02em]">
            Volumen, postura y pádel.
          </h1>
          <div className="flex flex-wrap gap-1.5">
            {['Frecuencia 3 · hombros', 'Énfasis espalda alta', '4 días + pádel'].map((c) => (
              <span
                key={c}
                className="whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] text-muted"
              >
                {c}
              </span>
            ))}
          </div>
        </header>

        {/* Reglas de oro */}
        <details className="mb-5 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[10.5px] font-semibold uppercase tracking-[.14em] text-accent">
            Reglas de oro <span className="text-faint">▾</span>
          </summary>
          <div className="px-4 pb-2">
            {RULES.map((r) => (
              <div key={r.key} className="flex gap-3 border-t border-line-soft py-3">
                <div className="w-[76px] shrink-0 text-[12px] font-semibold text-accent">
                  {r.key}
                </div>
                <div className="text-[13.5px] leading-snug">{r.val}</div>
              </div>
            ))}
          </div>
        </details>

        {/* Selector de fecha + estado */}
        <div className="mb-4 rounded-2xl border border-line bg-surface p-3 shadow-card">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              onClick={() => stepDate(-1)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted active:scale-95"
              aria-label="Día anterior"
            >
              <ChevronLeft size={17} />
            </button>
            <div className="text-center">
              <p className="text-[14px] font-semibold leading-tight">
                {weekdayName(date)} {isToday && <span className="text-accent">· Hoy</span>}
              </p>
              <p className="text-[11.5px] text-muted">{prettyDate(date)}</p>
            </div>
            <button
              onClick={() => stepDate(1)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted active:scale-95"
              aria-label="Día siguiente"
            >
              <ChevronRight size={17} />
            </button>
          </div>
          <Segmented
            options={STATUS_OPTS}
            value={status}
            onChange={(v) => dispatch({ type: 'SET_STATUS', date, dayId, status: v })}
            size="sm"
          />
        </div>

        {/* Contenido del día */}
        {day.type === 'rest' ? (
          <RestDay day={day} />
        ) : (
          <LiftDay
            day={day}
            date={date}
            dayId={dayId}
            hasPrev={Boolean(prev)}
            prevDate={prev?.date}
            onAutofill={autofill}
          />
        )}

        {/* Notas de sesión */}
        <div className="mt-5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[.12em] text-accent">
            Notas de la sesión
          </p>
          <textarea
            rows={3}
            value={session?.notes || ''}
            onChange={(e) =>
              dispatch({ type: 'SET_NOTES', date, dayId, notes: e.target.value })
            }
            placeholder="Sensaciones, técnica, energía, dolores…"
            className="w-full resize-y p-3 text-[13.5px] leading-snug"
          />
        </div>

        <footer className="py-6 text-center text-[11px] tracking-[.04em] text-faint">
          Rutina personal · revisar técnica antes que peso.
        </footer>
      </div>
    </div>
  )
}

function Aux({ tag, text }) {
  return (
    <div className="mb-3.5 flex items-start gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
      <span className="mt-px shrink-0 rounded-md bg-accent-soft px-2 py-[3px] text-[9.5px] font-semibold uppercase tracking-[.08em] text-accent">
        {tag}
      </span>
      <span className="text-[12.5px] leading-snug text-muted">{text}</span>
    </div>
  )
}

function LiftDay({ day, date, dayId, hasPrev, prevDate, onAutofill }) {
  return (
    <section className="animate-fade">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-semibold uppercase tracking-[.1em] text-accent">
          {day.num}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[.04em] text-faint">
          {day.label}
        </span>
      </div>
      <h2 className="text-[20px] font-bold leading-tight tracking-[-.01em]">{day.focus}</h2>
      <div className="my-4 h-px bg-line" />

      {hasPrev && (
        <button
          onClick={onAutofill}
          className="mb-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-accent bg-accent-soft py-2.5 text-[12.5px] font-semibold text-accent active:scale-[.99]"
        >
          <Sparkles size={15} /> Autocompletar con la semana anterior
          <span className="mono text-[11px] opacity-70">({prettyDate(prevDate)})</span>
        </button>
      )}

      {day.mobility && <Aux tag="Movilidad" text={day.mobility} />}

      <ul className="space-y-2.5">
        {day.exercises.map((ex, i) => (
          <ExerciseCard key={ex.id} date={date} dayId={dayId} exercise={ex} index={i + 1} />
        ))}
      </ul>

      {day.cardio && (
        <div className="mt-3 rounded-2xl bg-ink p-4 text-paper">
          <p className="on-ink-soft mb-1.5 text-[9.5px] font-semibold uppercase tracking-[.1em]">
            {day.cardio.tag}
          </p>
          <p className="mb-2 text-[15px] font-semibold tracking-[-.01em]">{day.cardio.title}</p>
          <div className="flex flex-wrap gap-1.5">
            {day.cardio.meta.map((m) => (
              <span
                key={m}
                className="on-ink mono rounded-full border border-on-ink px-2.5 py-1 text-[11px]"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {day.stretch && (
        <div className="mt-3.5">
          <Aux tag="Elongación" text={day.stretch} />
        </div>
      )}
    </section>
  )
}

function RestDay({ day }) {
  return (
    <section className="animate-fade rounded-2xl border border-dashed border-line bg-surface px-6 py-11 text-center">
      <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[.1em] text-accent">
        {day.num} · {day.label}
      </span>
      <h2 className="mb-2 text-[22px] font-bold tracking-[-.01em]">{day.restTitle}</h2>
      <p className="text-[13px] text-muted">{day.restText}</p>
      <span className="mt-4 inline-block rounded-full bg-accent-soft px-4 py-2 text-[11.5px] font-semibold text-accent">
        {day.restPill}
      </span>
    </section>
  )
}
