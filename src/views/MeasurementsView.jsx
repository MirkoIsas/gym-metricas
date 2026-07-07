import { useMemo, useState } from 'react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import { Minus, Plus, Target, TrendingDown, TrendingUp, Trash2 } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { bodyweightSeries, projectTarget, radarData } from '../lib/analytics.js'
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
    <div className="mx-auto min-h-screen max-w-app px-3.5 pt-5">
      <header className="mb-4">
        <h1 className="text-[20px] font-bold leading-tight tracking-[-.02em]">Mediciones</h1>
      </header>

      <SummaryCard measurements={state.measurements} />
      <GoalCard />
      <NewMeasurement latest={latest} onSave={(m) => dispatch({ type: 'ADD_MEASUREMENT', measurement: m })} />
      <RadarCard measurements={state.measurements} />

      <SectionTitle title="Historial" />
      {measurements.length === 0 ? (
        <Empty icon={Target} title="Sin mediciones" text="Cargá tu primera medición para ver proyecciones." />
      ) : (
        <ul className="space-y-2.5 pb-5">
          {measurements.map((m) => (
            <HistoryRow key={m.id} m={m} onDelete={() => dispatch({ type: 'DELETE_MEASUREMENT', id: m.id })} />
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------- Resumen: peso actual + cambios, en lenguaje simple ----------
function SummaryCard({ measurements }) {
  const series = useMemo(() => bodyweightSeries(measurements), [measurements])
  if (series.length === 0) {
    return (
      <Card className="mb-4 p-4 text-center">
        <p className="text-[12px] text-muted">Cargá tu peso para ver un resumen simple acá.</p>
      </Card>
    )
  }

  const last = series[series.length - 1]
  const prev = series.length > 1 ? series[series.length - 2] : null
  const first = series[0]
  const deltaPrev = prev ? round1(last.weight - prev.weight) : null
  const deltaTotal = first && first !== last ? round1(last.weight - first.weight) : null

  return (
    <Card className="mb-4 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-accent">Peso actual</p>
      <div className="mt-1 flex items-end gap-2">
        <span className="mono text-[32px] font-bold leading-none tabnums">{round1(last.weight)}</span>
        <span className="mb-1 text-[13px] text-muted">kg</span>
      </div>
      <p className="mt-1 text-[11px] text-faint">Última medición: {prettyDate(last.date)}</p>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line-soft pt-3">
        <ChangeChip label="Vs. anterior" delta={deltaPrev} />
        <ChangeChip label="Desde el inicio" delta={deltaTotal} />
      </div>
    </Card>
  )
}

function ChangeChip({ label, delta }) {
  if (delta == null) {
    return (
      <div className="rounded-lg border border-line-soft bg-paper px-2.5 py-2">
        <p className="text-[9.5px] font-semibold uppercase tracking-[.06em] text-faint">{label}</p>
        <p className="mono mt-0.5 text-[14px] text-faint">—</p>
      </div>
    )
  }
  const isUp = delta > 0
  const isFlat = delta === 0
  const Icon = isFlat ? Minus : isUp ? TrendingUp : TrendingDown
  return (
    <div className="rounded-lg border border-line-soft bg-paper px-2.5 py-2">
      <p className="text-[9.5px] font-semibold uppercase tracking-[.06em] text-faint">{label}</p>
      <p className="mono mt-0.5 flex items-center gap-1 text-[14px] font-medium tabnums text-ink">
        <Icon size={12} className="text-accent" />
        {isUp ? '+' : ''}
        {delta} kg
      </p>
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
      <SectionTitle eyebrow="Análisis predictivo" title="Objetivo de peso" description="Definí una meta y te decimos cuándo la vas a alcanzar según tu ritmo actual." />
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-2">
          <Target size={14} className="text-accent" />
          <input
            inputMode="decimal"
            value={state.goals.targetWeight}
            onChange={(e) => dispatch({ type: 'SET_GOAL', patch: { targetWeight: e.target.value } })}
            placeholder="75"
            className="mono w-14 border-0 bg-transparent p-0 text-center text-[15px] tabnums focus:border-0"
            style={{ background: 'transparent', border: 'none' }}
          />
          <span className="text-[11px] text-muted">kg</span>
        </div>
        <Projection proj={proj} />
      </div>
    </Card>
  )
}

function Projection({ proj }) {
  if (!proj) {
    return <p className="flex-1 text-[11px] leading-snug text-muted">Definí un objetivo para proyectar.</p>
  }
  if (proj.status === 'insufficient') {
    return <p className="flex-1 text-[11px] leading-snug text-muted">Necesitás al menos 2 mediciones de peso.</p>
  }
  const per = round1(Math.abs(proj.perWeek || 0))
  const dir = (proj.perWeek || 0) < 0 ? 'bajando' : 'subiendo'
  if (proj.status === 'reached')
    return <p className="flex-1 text-[11px] leading-snug text-accent">Ya estás en tu objetivo (~{round1(proj.current)} kg).</p>
  if (proj.status === 'flat')
    return <p className="flex-1 text-[11px] leading-snug text-muted">Peso estable (~{round1(proj.current)} kg).</p>
  if (proj.status === 'diverging')
    return <p className="flex-1 text-[11px] leading-snug text-muted">Dirección contraria: {dir} {per} kg/sem.</p>
  return (
    <p className="flex-1 text-[11px] leading-snug text-ink">
      <b>{per} kg/sem</b> → objetivo el{' '}
      <b className="text-accent">{proj.etaPretty}</b>{' '}
      <span className="text-muted">(~{round1(proj.weeks)} sem)</span>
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
        className="flex w-full items-center justify-between px-3.5 py-3 text-left"
      >
        <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-accent">
          <Plus size={14} /> Nueva medición
        </span>
        <span className="text-faint text-[10px]">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="border-t border-line-soft p-3.5">
          <div className="mb-2.5">
            <Field label="Fecha">
              <input
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                className="h-9 w-full px-2.5 text-[12.5px]"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {FIELDS.map((f) => (
              <Field key={f.key} label={`${f.label} (${f.unit})`}>
                <input
                  inputMode="decimal"
                  value={form[f.key] ?? ''}
                  onChange={(e) => set(f.key, e.target.value)}
                  placeholder={latest?.[f.key] ? String(latest[f.key]) : '–'}
                  className="mono h-9 w-full px-2.5 text-center text-[13.5px] tabnums"
                />
              </Field>
            ))}
          </div>
          <button
            onClick={save}
            className="mt-3.5 w-full rounded-lg bg-ink py-2.5 text-[12.5px] font-semibold text-paper active:scale-[.99]"
          >
            Guardar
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
    <Card className="mb-4 p-4">
      <SectionTitle eyebrow="Radar" title="Equilibrio físico" description="Compará tu tren superior (hombros, pecho, brazos) con el inferior (piernas, cadera)." />
      {!data ? (
        <Empty icon={Target} title="Sin medidas" text="Cargá medidas antropométricas para ver el radar." />
      ) : (
        <>
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.data} outerRadius="72%">
                <PolarGrid stroke={c.line} />
                <PolarAngleAxis dataKey="axis" tick={{ fill: c.muted, fontSize: 9 }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                {data.hasBaseline && (
                  <Radar name="Inicial" dataKey="Inicial" stroke={c.faint} fill={c.faint} fillOpacity={0.12} />
                )}
                <Radar name="Actual" dataKey="Actual" stroke={c.accent} fill={c.accent} fillOpacity={0.28} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-line-soft pt-2.5 text-[11px]">
            <div className="flex items-center gap-2">
              <Legend color={c.accent} label="Actual" />
              {data.hasBaseline && <Legend color={c.faint} label="Inicial" />}
            </div>
            {data.ratio && (
              <span className="text-muted">
                Superior/inferior: <b className="mono text-ink">{round1(data.ratio)}</b>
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
    <span className="flex items-center gap-1 text-muted">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}

function HistoryRow({ m, onDelete }) {
  const fields = FIELDS.filter((f) => m[f.key] !== undefined && m[f.key] !== '')
  const w = m.weight
  return (
    <Card className="p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-semibold">{prettyDate(m.date)}</p>
          {w && (
            <p className="mono mt-0.5 text-[17px] font-medium leading-none tabnums">
              {w}
              <span className="ml-0.5 text-[10px] text-faint">kg</span>
            </p>
          )}
        </div>
        <button
          onClick={onDelete}
          className="grid h-7 w-7 place-items-center rounded-md border border-line text-faint active:text-accent"
          aria-label="Eliminar"
        >
          <Trash2 size={13} />
        </button>
      </div>
      {fields.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line-soft pt-2">
          {fields
            .filter((f) => f.key !== 'weight')
            .map((f) => (
              <span
                key={f.key}
                className="rounded bg-line-soft px-1.5 py-0.5 text-[10px] text-muted"
              >
                {f.label} <b className="mono text-ink">{m[f.key]}</b>
              </span>
            ))}
        </div>
      )}
    </Card>
  )
}
