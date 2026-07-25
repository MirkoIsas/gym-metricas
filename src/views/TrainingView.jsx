import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { BLOCK_TONES, MUSCLES, dayBlocks, groupBlocks } from '../data/routine.js'
import { useApp } from '../store/AppContext.jsx'
import { useRoutine } from '../hooks/useRoutine.js'
import { previousSession } from '../lib/analytics.js'
import { addDays, prettyDate, todayISO, weekdayName } from '../lib/calc.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import { Field, Segmented, TONE_COLOR } from '../components/ui.jsx'

export default function TrainingView() {
  const { state, dispatch } = useApp()
  const { days, dayById, weekdayMap } = useRoutine()
  const today = todayISO()
  const [date, setDate] = useState(today)
  const [dayId, setDayId] = useState(weekdayMap[new Date().getDay()] || days[0]?.id || 'd1')

  const day = dayById[dayId] || days[0]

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
        <div className="no-scrollbar mx-auto flex max-w-app gap-1 overflow-x-auto px-2.5 py-2">
          {days.map((d) => {
            const active = d.id === dayId
            return (
              <button
                key={d.id}
                onClick={() => setDayId(d.id)}
                className={`min-w-[52px] flex-1 rounded-xl px-1 py-1.5 text-center transition-all ${
                  active ? 'text-white shadow-glow' : 'text-muted'
                } ${d.type === 'rest' && !active ? 'opacity-60' : ''}`}
                style={
                  active
                    ? { backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2) 62%, var(--grad-3))' }
                    : undefined
                }
              >
                <span className="block text-[10.5px] font-extrabold uppercase tracking-[.04em]">
                  {d.dow}
                </span>
                <span
                  className={`block text-[8px] font-semibold ${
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

      <div className="mx-auto max-w-app px-3.5">
        <div className="mt-4 mb-4 flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-3 shadow-card">
          <button
            onClick={() => stepDate(-1)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted active:scale-95"
            aria-label="Día anterior"
          >
            <ChevronLeft size={17} />
          </button>
          <div className="text-center">
            <p className="text-[14px] font-bold leading-tight">
              {weekdayName(date)}{' '}
              {isToday && <span className="text-gradient font-extrabold">· Hoy</span>}
            </p>
            <p className="text-[11.5px] text-muted">{prettyDate(date)}</p>
          </div>
          <button
            onClick={() => stepDate(1)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted active:scale-95"
            aria-label="Día siguiente"
          >
            <ChevronRight size={17} />
          </button>
        </div>

        {day?.type === 'rest' ? (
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

        <div className="mt-4">
          <textarea
            rows={2}
            value={state.logs[date]?.notes || ''}
            onChange={(e) =>
              dispatch({ type: 'SET_NOTES', date, dayId, notes: e.target.value })
            }
            placeholder="Notas de la sesión…"
            className="w-full resize-y p-3 text-[12.5px] leading-snug"
          />
        </div>

        <div className="pb-5" />
      </div>
    </div>
  )
}

function Aux({ tag, text }) {
  return (
    <div className="mb-2.5 flex items-start gap-2 rounded-xl border border-line bg-surface px-3 py-2.5">
      <span className="mt-px shrink-0 rounded-full bg-accent-soft px-2 py-[3px] text-[8px] font-bold uppercase tracking-[.06em] text-accent">
        {tag}
      </span>
      <span className="text-[11.5px] leading-snug text-muted">{text}</span>
    </div>
  )
}

function LiftDay({ day, date, dayId, hasPrev, prevDate, onAutofill }) {
  const { state, dispatch } = useApp()
  const [reordering, setReordering] = useState(false)
  const [addingBlock, setAddingBlock] = useState(false)
  const custom = state.customExercises[dayId] || []
  const order = state.order[dayId]
  const removed = state.removed[dayId]
  const blockDefs = state.blocks[dayId] || []
  const blockOfMap = state.blockOf[dayId] || {}
  const blocks = useMemo(() => dayBlocks(day, custom, order, removed), [day, custom, order, removed])
  const groups = useMemo(() => groupBlocks(blocks, blockDefs, blockOfMap), [blocks, blockDefs, blockOfMap])

  const move = (id, dir) => {
    const ids = blocks.map((b) => b.id)
    const i = ids.indexOf(id)
    const j = i + dir
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    dispatch({ type: 'SET_ORDER', dayId, ids })
  }

  const addBlock = (name, tone) => {
    const clean = name.trim()
    if (!clean) return
    dispatch({ type: 'ADD_BLOCK', dayId, block: { name: clean, tone } })
    setAddingBlock(false)
  }

  const renameBlock = (id, name) => {
    const clean = name.trim()
    if (!clean) return
    dispatch({ type: 'RENAME_BLOCK', dayId, id, patch: { name: clean } })
  }

  const deleteBlock = (id) => {
    if (!confirm('¿Eliminar este bloque? Los ejercicios vuelven a "General".')) return
    dispatch({ type: 'DELETE_BLOCK', dayId, id })
  }

  return (
    <section className="animate-fade">
      {hasPrev && !reordering && (
        <button
          onClick={onAutofill}
          className="btn-primary mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-[12px] font-bold active:scale-[.99]"
        >
          <Sparkles size={14} /> Autocompletar semana anterior
        </button>
      )}

      {day.mobility && !reordering && <Aux tag="Movilidad" text={day.mobility} />}

      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-bold uppercase tracking-[.08em] text-faint">
          {blocks.length} ejercicios
        </span>
        <div className="flex items-center gap-1.5">
          {!reordering && (
            <button
              onClick={() => setAddingBlock((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-bold active:scale-95 ${
                addingBlock ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
              }`}
            >
              <Layers size={12} /> Bloque
            </button>
          )}
          <button
            onClick={() => setReordering((r) => !r)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-bold active:scale-95 ${
              reordering ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
            }`}
          >
            {reordering ? <Check size={12} /> : <ArrowUpDown size={12} />}
            {reordering ? 'Listo' : 'Reordenar'}
          </button>
        </div>
      </div>

      {addingBlock && <NewBlockForm onCancel={() => setAddingBlock(false)} onSave={addBlock} />}

      {reordering ? (
        <ul className="space-y-3">
          {blocks.map((ex, i) => (
            <ExerciseCard
              key={ex.id}
              date={date}
              dayId={dayId}
              exercise={ex}
              index={i + 1}
              blockDefs={blockDefs}
              blockId={blockOfMap[ex.id] || null}
              controls={{
                reordering: true,
                isFirst: i === 0,
                isLast: i === blocks.length - 1,
                onUp: () => move(ex.id, -1),
                onDown: () => move(ex.id, +1),
              }}
            />
          ))}
        </ul>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <div key={g.block?.id || 'general'}>
              {g.block && (
                <BlockHeader
                  block={g.block}
                  count={g.items.length}
                  onRename={(name) => renameBlock(g.block.id, name)}
                  onDelete={() => deleteBlock(g.block.id)}
                />
              )}
              {g.block && !g.items.length && (
                <p className="mb-2 rounded-xl border border-dashed border-line px-3 py-3 text-center text-[11px] text-faint">
                  Sin ejercicios todavía. Agregá uno abajo y asignalo a este bloque.
                </p>
              )}
              <ul className="space-y-3">
                {g.items.map((ex) => {
                  const idx = blocks.findIndex((b) => b.id === ex.id)
                  return (
                    <ExerciseCard
                      key={ex.id}
                      date={date}
                      dayId={dayId}
                      exercise={ex}
                      index={idx + 1}
                      blockDefs={blockDefs}
                      blockId={blockOfMap[ex.id] || null}
                    />
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      {!reordering && (
        <AddExercise
          blockDefs={blockDefs}
          onAdd={(ex, blockId) => dispatch({ type: 'ADD_CUSTOM_EXERCISE', dayId, exercise: ex, blockId })}
        />
      )}

      {day.cardio && !reordering && (
        <div
          className="relative mt-3 overflow-hidden rounded-2xl p-4 text-white shadow-glow"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-cool-1), var(--grad-cool-2))' }}
        >
          <p className="on-ink-soft mb-1.5 text-[8px] font-bold uppercase tracking-[.08em]">
            {day.cardio.tag}
          </p>
          <p className="mb-2 text-[14px] font-extrabold tracking-[-.01em]">{day.cardio.title}</p>
          <div className="flex flex-wrap gap-1.5">
            {day.cardio.meta.map((m) => (
              <span
                key={m}
                className="on-ink mono rounded-full border border-on-ink px-2.5 py-1 text-[10px] font-semibold"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {day.stretch && !reordering && (
        <div className="mt-3">
          <Aux tag="Elongación" text={day.stretch} />
        </div>
      )}
    </section>
  )
}

function BlockHeader({ block, count, onRename, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(block.name)
  const color = TONE_COLOR[block.tone] || TONE_COLOR.brand

  if (editing) {
    return (
      <div className="mb-2 flex items-center gap-1.5">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (onRename(name), setEditing(false))}
          className="h-9 flex-1 px-2.5 text-[12.5px] font-semibold"
        />
        <button
          onClick={() => {
            onRename(name)
            setEditing(false)
          }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
        >
          <Check size={15} />
        </button>
        <button
          onClick={() => setEditing(false)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-muted"
        >
          <X size={15} />
        </button>
      </div>
    )
  }

  return (
    <div
      className="mb-2 flex items-center justify-between gap-2 rounded-xl border-l-4 px-3 py-2"
      style={{
        borderColor: color,
        background: `color-mix(in srgb, ${color} 12%, var(--surface))`,
      }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
        <p className="truncate text-[12.5px] font-extrabold" style={{ color }}>
          {block.name}
        </p>
        <span className="shrink-0 text-[10px] font-semibold text-faint">· {count}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={() => setEditing(true)}
          className="grid h-6 w-6 place-items-center rounded-md text-faint active:text-ink"
          aria-label="Renombrar bloque"
        >
          <Pencil size={12} />
        </button>
        <button
          onClick={onDelete}
          className="grid h-6 w-6 place-items-center rounded-md text-faint active:text-danger"
          aria-label="Eliminar bloque"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  )
}

function NewBlockForm({ onSave, onCancel }) {
  const [name, setName] = useState('')
  const [tone, setTone] = useState('brand')

  return (
    <div className="animate-pop mb-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card">
      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[.1em] text-accent">
        Nuevo bloque de entrenamiento
      </p>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ej. Abdominales, Antebrazo…"
        className="h-10 w-full px-2.5 text-[13px]"
      />
      <div className="mt-2.5 flex gap-1.5">
        {BLOCK_TONES.map((t) => (
          <button
            key={t}
            onClick={() => setTone(t)}
            className="h-8 flex-1 rounded-lg border-2 transition-transform active:scale-95"
            style={{
              borderColor: tone === t ? TONE_COLOR[t] : 'transparent',
              backgroundImage:
                t === 'brand'
                  ? 'linear-gradient(135deg, var(--grad-1), var(--grad-2))'
                  : t === 'cool'
                    ? 'linear-gradient(135deg, var(--grad-cool-1), var(--grad-cool-2))'
                    : t === 'warm'
                      ? 'linear-gradient(135deg, var(--grad-warm-1), var(--grad-warm-2))'
                      : 'linear-gradient(135deg, var(--grad-success-1), var(--grad-success-2))',
            }}
            aria-label={`Color ${t}`}
          />
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-line py-2.5 text-[12.5px] font-bold text-muted active:scale-[.99]"
        >
          Cancelar
        </button>
        <button
          onClick={() => onSave(name, tone)}
          disabled={!name.trim()}
          className="flex-[2] rounded-lg py-2.5 text-[12.5px] font-bold text-white active:scale-[.99] disabled:opacity-40"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
        >
          Crear bloque
        </button>
      </div>
    </div>
  )
}

const SIZE_OPTS = [
  { value: 'small', label: 'Chico' },
  { value: 'big', label: 'Grande' },
]

function AddExercise({ onAdd, blockDefs }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', muscle: 'hombros', series: '3', reps: '12', size: 'small', blockId: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = () => {
    const name = form.name.trim()
    if (!name) return
    onAdd(
      {
        name,
        muscle: form.muscle,
        series: Math.max(1, parseInt(form.series, 10) || 3),
        reps: form.reps.trim() || '12',
        size: form.size,
      },
      form.blockId || null
    )
    setForm({ name: '', muscle: 'hombros', series: '3', reps: '12', size: 'small', blockId: '' })
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-line py-3 text-[12px] font-bold text-muted active:scale-[.99]"
      >
        <Plus size={14} /> Agregar ejercicio
      </button>
    )
  }

  return (
    <div className="mt-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card">
      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[.1em] text-accent">
        Nuevo ejercicio
      </p>
      <div className="space-y-2.5">
        <Field label="Ejercicio">
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Ej. Elevaciones frontales"
            className="h-10 w-full px-2.5 text-[13px]"
            autoFocus
          />
        </Field>
        <Field label="Grupo muscular">
          <select
            value={form.muscle}
            onChange={(e) => set('muscle', e.target.value)}
            className="h-10 w-full px-2.5 text-[13px]"
          >
            {Object.entries(MUSCLES).map(([key, m]) => (
              <option key={key} value={key}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        {blockDefs.length > 0 && (
          <Field label="Bloque">
            <select
              value={form.blockId}
              onChange={(e) => set('blockId', e.target.value)}
              className="h-10 w-full px-2.5 text-[13px]"
            >
              <option value="">General</option>
              {blockDefs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Series">
            <input
              inputMode="numeric"
              value={form.series}
              onChange={(e) => set('series', e.target.value)}
              className="mono h-10 w-full px-2.5 text-center text-[14px] tabnums"
            />
          </Field>
          <Field label="Reps">
            <input
              value={form.reps}
              onChange={(e) => set('reps', e.target.value)}
              placeholder="12"
              className="mono h-10 w-full px-2.5 text-center text-[14px] tabnums"
            />
          </Field>
        </div>
        <Field label="Descanso">
          <Segmented options={SIZE_OPTS} value={form.size} onChange={(v) => set('size', v)} size="sm" />
        </Field>
      </div>
      <div className="mt-3.5 flex gap-2">
        <button
          onClick={() => setOpen(false)}
          className="flex-1 rounded-lg border border-line py-2.5 text-[12.5px] font-bold text-muted active:scale-[.99]"
        >
          Cancelar
        </button>
        <button
          onClick={save}
          disabled={!form.name.trim()}
          className="flex-[2] rounded-lg py-2.5 text-[12.5px] font-bold text-white active:scale-[.99] disabled:opacity-40"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
        >
          Agregar
        </button>
      </div>
    </div>
  )
}

function RestDay({ day }) {
  return (
    <section
      className="animate-fade relative overflow-hidden rounded-[24px] px-5 py-10 text-center text-white shadow-glow"
      style={{ backgroundImage: 'linear-gradient(150deg, var(--grad-cool-1), var(--grad-1) 60%, var(--grad-2))' }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full opacity-25 blur-2xl"
        style={{ background: 'radial-gradient(circle, white, transparent 70%)' }}
      />
      <h2 className="relative mb-2 text-[20px] font-extrabold tracking-[-.01em]">{day.restTitle}</h2>
      <p className="relative text-[12.5px] on-ink-soft">{day.restText}</p>
      <span className="relative mt-4 inline-block rounded-full bg-white/20 px-4 py-1.5 text-[10.5px] font-bold backdrop-blur-sm">
        {day.restPill}
      </span>
    </section>
  )
}
