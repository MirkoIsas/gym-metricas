import { useMemo, useState } from 'react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import { Plus, Target, Trash2 } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { projectTarget, radarData } from '../lib/analytics.js'
import { prettyDate, round1, todayISO } from '../lib/calc.js'
import { useThemeColors } from '../hooks/useThemeColors.js'
import { Card, Empty, Field, SectionTitle } from '../components/ui.jsx'

const FIELDS = [
  { key: 'weight', label: 'Peso', unit: 'kg', step: '0.1' },
  { key: 'bodyFat', label: '% Grasa', unit: '%', step: '0.1' },
  { key: 'neck', label: 'Cuello', unit: 'cm' },
  { key: 'shoulders', label: 'Hombros', unit: 'cm' },
  { key: 'chest', label: 'Pecho', unit: 'cm' },
  { key: 'waist', label: 'Cintura', unit: 'cm' },
  { key: 'hips', label: 'Cadera', unit: 'cm' },
  { key: 'biceps', label: 'Bíceps', unit: 'cm' },
  { key: 'quads', label: 'Cuádriceps', unit: 'cm' },
  { key: 'calves', label: 'Gemelos', unit: 'cm' },
]

export default function MeasurementsView() {
  const { state, dispatch } = useApp()
  const measurements = useMemo(
    () => [...state.measurements].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.measurements]
  )
  const latest = measurements[0]

  return (
    <div className="mx-auto min-h-screen max-w-app px-4 pt-6">
      <header className="mb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[.16em] text-accent">
          Mediciones & progresión
        </p>
        <h1 className="text-[26px] font-bold leading-tight tracking-[-.02em]">Tu cuerpo, en datos.</h1>
      </header>

      <GoalCard />
      <NewMeasurement latest={latest} onSave={(m) => dispatch({ type: 'ADD_MEASUREMENT', measurement: m })} />
      <RadarCard measurements={state.measurements} />

      <SectionTitle eyebrow="Historial" title="Mediciones registradas" />
      {measurements.length === 0 ? (
        <Empty icon={Target} title="Sin mediciones aún" text="Cargá tu primera medición para empezar a ver tu progreso y proyecciones." />
      ) : (
        <ul className="space-y-2.5 pb-4">
          {measurements.map((m) => (
            <HistoryRow key={m.id} m={m} onDelete={() => dispatch({ type: 'DELETE_MEASUREMENT', id: m.id })} />
          ))}
        </ul>
      )}
    </div>
  )
}

function GoalCard() {
  const { state, dispatch } = useApp()
  const target = parseFloat(state.goals.targetWeight)
  const proj = useMemo(
    () => (Number.isFinite(target) ? projectTarget(state.measurements, target) : null),
    [state.measurements, target]
  )

  return (
    <Card className="mb-4 p-4">
      <SectionTitle eyebrow="Análisis predictivo" title="Objetivo de peso" />
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2">
          <Target size={16} className="text-accent" />
          <input
            inputMode="decimal"
            value={state.goals.targetWeight}
            onChange={(e) => dispatch({ type: 'SET_GOAL', patch: { targetWeight: e.target.value } })}
            placeholder="75"
            className="mono w-16 border-0 bg-transparent p-0 text-center text-[18px] tabnums focus:border-0"
            style={{ background: 'transparent', border: 'none' }}
          />
          <span className="text-[13px] text-muted">kg</span>
        </div>
        <Projection proj={proj} />
      </div>
    </Card>
  )
}

function Projection({ proj }) {
  if (!proj) {
    return <p className="flex-1 text-[12.5px] leading-snug text-muted">Definí un objetivo para proyectar tu fecha estimada.</p>
  }
  if (proj.status === 'insufficient') {
    return <p className="flex-1 text-[12.5px] leading-snug text-muted">Registrá al menos 2 mediciones de peso (mejor en 4 semanas) para proyectar.</p>
  }
  const per = round1(Math.abs(proj.perWeek || 0))
  const dir = (proj.perWeek || 0) < 0 ? 'bajando' : 'subiendo'
  if (proj.status === 'reached')
    return <p className="flex-1 text-[12.5px] leading-snug text-accent">Ya estás en tu objetivo (≈{round1(proj.current)} kg). 🎯</p>
  if (proj.status === 'flat')
    return <p className="flex-1 text-[12.5px] leading-snug text-muted">Peso estable (~{round1(proj.current)} kg). Ajustá dieta o volumen para mover la aguja.</p>
  if (proj.status === 'diverging')
    return <p className="flex-1 text-[12.5px] leading-snug text-muted">Vas en dirección contraria: {dir} {per} kg/sem. Revisá el plan.</p>
  return (
    <p className="flex-1 text-[12.5px] leading-snug text-ink">
      A <b>{per} kg/sem</b> ({dir}) llegás a tu objetivo el{' '}
      <b className="text-accent">{proj.etaPretty}</b>{' '}
      <span className="text-muted">(~{round1(proj.weeks)} sem)</span>.
    </p>
  )
}

function NewMeasurement({ latest, onSave }) {
  const blank = { date: todayISO() }
  const [form, setForm] = useState(blank)
  const [open, setOpen] = useState(false)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = () => {
    const clean = { date: form.date || todayISO() }
    let any = false
    for (const f of FIELDS) {
      const v = form[f.key]
      if (v !== undefined && v !== '') {
        clean[f.key] = v
        any = true
      }
    }
    if (!any) return
    onSave(clean)
    setForm({ date: todayISO() })
    setOpen(false)
  }

  return (
    <Card className="mb-4 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left"
      >
        <span className="flex items-center gap-2 text-[13.5px] font-semibold text-accent">
          <Plus size={16} /> Nueva medición
        </span>
        <span className="text-faint">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="border-t border-line-soft p-4">
          <div className="mb-3">
            <Field label="Fecha">
              <input
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                className="h-10 w-full px-3 text-[14px]"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <Field key={f.key} label={`${f.label} (${f.unit})`}>
                <input
                  inputMode="decimal"
                  value={form[f.key] ?? ''}
                  onChange={(e) => set(f.key, e.target.value)}
                  placeholder={latest?.[f.key] ? String(latest[f.key]) : '–'}
                  className="mono h-10 w-full px-3 text-center text-[15px] tabnums"
                />
              </Field>
            ))}
          </div>
          <button
            onClick={save}
            className="mt-4 w-full rounded-xl bg-ink py-3 text-[14px] font-semibold text-paper active:scale-[.99]"
          >
            Guardar medición
          </button>
        </div>
      )}
    </Card>
  )
}

function RadarCard({ measurements }) {
  const c = useThemeColors()
  const data = useMemo(() => radarData(measurements), [measurements])

  return (
    <Card className="mb-5 p-4">
      <SectionTitle eyebrow="Radar de progreso" title="Equilibrio físico" />
      {!data ? (
        <Empty icon={Target} title="Sin medidas antropométricas" text="Cargá medidas (hombros, pecho, cintura…) para ver tu radar superior vs. inferior." />
      ) : (
        <>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.data} outerRadius="72%">
                <PolarGrid stroke={c.line} />
                <PolarAngleAxis dataKey="axis" tick={{ fill: c.muted, fontSize: 10 }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                {data.hasBaseline && (
                  <Radar name="Inicial" dataKey="Inicial" stroke={c.faint} fill={c.faint} fillOpacity={0.12} />
                )}
                <Radar name="Actual" dataKey="Actual" stroke={c.accent} fill={c.accent} fillOpacity={0.28} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-line-soft pt-3 text-[12px]">
            <div className="flex items-center gap-3">
              <Legend color={c.accent} label="Actual" />
              {data.hasBaseline && <Legend color={c.faint} label="Inicial" />}
            </div>
            {data.ratio && (
              <span className="text-muted">
                Índice sup/inf: <b className="mono text-ink">{round1(data.ratio)}</b>
              </span>
            )}
          </div>
        </>
      )}
    </Card>
  )
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1.5 text-muted">
      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}

function HistoryRow({ m, onDelete }) {
  const fields = FIELDS.filter((f) => m[f.key] !== undefined && m[f.key] !== '')
  const w = m.weight
  return (
    <Card className="p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13.5px] font-semibold">{prettyDate(m.date)}</p>
          {w && (
            <p className="mono mt-0.5 text-[20px] font-medium leading-none tabnums">
              {w}
              <span className="ml-1 text-[12px] text-faint">kg</span>
            </p>
          )}
        </div>
        <button
          onClick={onDelete}
          className="grid h-8 w-8 place-items-center rounded-lg border border-line text-faint active:text-accent"
          aria-label="Eliminar medición"
        >
          <Trash2 size={15} />
        </button>
      </div>
      {fields.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line-soft pt-2.5">
          {fields
            .filter((f) => f.key !== 'weight')
            .map((f) => (
              <span
                key={f.key}
                className="rounded-md bg-line-soft px-2 py-1 text-[11px] text-muted"
              >
                {f.label} <b className="mono text-ink">{m[f.key]}</b>
                {f.unit === 'cm' ? '' : f.unit}
              </span>
            ))}
        </div>
      )}
    </Card>
  )
}
