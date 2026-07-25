import { useMemo, useState } from 'react'
import {
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import {
  Activity,
  ChevronDown,
  Flame,
  Percent,
  Plus,
  Ruler,
  Scale,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Trash2,
  X,
} from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import {
  bmiCategory,
  bodyweightSeries,
  fieldTrend,
  measurementStreakWeeks,
  projectTarget,
  radarData,
  whrCategory,
} from '../lib/analytics.js'
import { bmi, leanMass, prettyDate, round1, todayISO, whr } from '../lib/calc.js'
import { useThemeColors } from '../hooks/useThemeColors.js'
import { Card, Empty, Field, Hero, ProgressBar, Segmented, Tag } from '../components/ui.jsx'

const CATEGORIES = [
  { key: 'body', label: 'Composición', tone: 'brand', color: 'var(--grad-1)' },
  { key: 'upper', label: 'Tren superior', tone: 'cool', color: 'var(--grad-cool-1)' },
  { key: 'core', label: 'Cintura y cadera', tone: 'warm', color: 'var(--grad-warm-1)' },
  { key: 'lower', label: 'Piernas', tone: 'success', color: 'var(--grad-success-1)' },
]

const FIELDS = [
  { key: 'weight', label: 'Peso', unit: 'kg', step: '0.1', cat: 'body', icon: Scale },
  { key: 'bodyFat', label: '% Grasa corporal', unit: '%', step: '0.1', cat: 'body', icon: Percent },
  { key: 'neck', label: 'Cuello', unit: 'cm', cat: 'upper', icon: Ruler },
  { key: 'shoulders', label: 'Hombros', unit: 'cm', cat: 'upper', icon: Ruler },
  { key: 'chest', label: 'Pecho', unit: 'cm', cat: 'upper', icon: Ruler },
  { key: 'biceps', label: 'Bíceps', unit: 'cm', cat: 'upper', icon: Ruler },
  { key: 'forearm', label: 'Antebrazo', unit: 'cm', cat: 'upper', icon: Ruler },
  { key: 'waist', label: 'Cintura', unit: 'cm', cat: 'core', icon: Ruler },
  { key: 'hips', label: 'Cadera', unit: 'cm', cat: 'core', icon: Ruler },
  { key: 'quads', label: 'Muslo (cuádriceps)', unit: 'cm', cat: 'lower', icon: Ruler },
  { key: 'calves', label: 'Pantorrilla', unit: 'cm', cat: 'lower', icon: Ruler },
]

const TABS = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'medidas', label: 'Medidas' },
  { value: 'radar', label: 'Equilibrio' },
  { value: 'historial', label: 'Historial' },
]

export default function MeasurementsView() {
  const { state, dispatch } = useApp()
  const [tab, setTab] = useState('resumen')
  const [formOpen, setFormOpen] = useState(false)
  const measurements = useMemo(
    () => [...state.measurements].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.measurements]
  )
  const latest = measurements[0]

  return (
    <div className="mx-auto min-h-screen max-w-app px-3.5 pt-4">
      <Hero
        eyebrow="Cuerpo"
        title="Medidas & Evolución"
        subtitle="Registrá tus medidas y te explicamos el progreso en criollo, sin vueltas."
        icon={Sparkles}
        tone="brand"
      />

      <button
        onClick={() => setFormOpen(true)}
        className="btn-primary mb-4 flex w-full items-center justify-center gap-1.5 rounded-2xl py-3.5 text-[13px] font-bold active:scale-[.99]"
      >
        <Plus size={16} /> Nueva medición
      </button>

      <div className="mb-4">
        <Segmented options={TABS} value={tab} onChange={setTab} size="sm" />
      </div>

      {tab === 'resumen' && <ResumenTab measurements={measurements} state={state} dispatch={dispatch} />}
      {tab === 'medidas' && <MedidasTab measurements={measurements} latest={latest} />}
      {tab === 'radar' && <RadarTab measurements={measurements} />}
      {tab === 'historial' && (
        <HistorialTab measurements={measurements} onDelete={(id) => dispatch({ type: 'DELETE_MEASUREMENT', id })} />
      )}

      {formOpen && (
        <NewMeasurementModal
          latest={latest}
          onClose={() => setFormOpen(false)}
          onSave={(m) => {
            dispatch({ type: 'ADD_MEASUREMENT', measurement: m })
            setFormOpen(false)
          }}
        />
      )}

      <div className="pb-5" />
    </div>
  )
}

// ============================================================
// RESUMEN
// ============================================================
function ResumenTab({ measurements, state, dispatch }) {
  const series = useMemo(() => bodyweightSeries(measurements), [measurements])
  const streak = useMemo(() => measurementStreakWeeks(measurements), [measurements])

  if (series.length === 0 && measurements.length === 0) {
    return (
      <Empty
        icon={Target}
        title="Sin mediciones todavía"
        text="Tocá «Nueva medición» y cargá tu peso para empezar a ver tu progreso explicado."
      />
    )
  }

  return (
    <div className="space-y-4">
      <WeightHeroCard series={series} />
      {streak > 0 && <StreakCard weeks={streak} />}
      <GoalCard measurements={measurements} state={state} dispatch={dispatch} />
      <BmiCard measurements={measurements} state={state} dispatch={dispatch} />
      <WhrCard measurements={measurements} />
    </div>
  )
}

function WeightHeroCard({ series }) {
  const c = useThemeColors()
  if (series.length === 0) {
    return (
      <Card className="p-4 text-center">
        <p className="text-[12.5px] text-muted">Cargá tu peso para ver un resumen simple acá.</p>
      </Card>
    )
  }
  const last = series[series.length - 1]
  const prev = series.length > 1 ? series[series.length - 2] : null
  const first = series[0]
  const deltaPrev = prev ? round1(last.weight - prev.weight) : null
  const deltaTotal = first && first !== last ? round1(last.weight - first.weight) : null

  return (
    <Card className="p-4">
      <p className="text-[10px] font-bold uppercase tracking-[.12em] text-accent">Peso actual</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <div className="flex items-end gap-2">
          <span className="mono text-[34px] font-extrabold leading-none tabnums">{round1(last.weight)}</span>
          <span className="mb-1 text-[13px] font-semibold text-muted">kg</span>
        </div>
        {series.length >= 2 && (
          <div className="h-12 w-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series.slice(-10)}>
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke={c.accent}
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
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
      <div className="rounded-xl border border-line-soft bg-surface-2 px-2.5 py-2">
        <p className="text-[9.5px] font-bold uppercase tracking-[.06em] text-faint">{label}</p>
        <p className="mono mt-0.5 text-[14px] text-faint">—</p>
      </div>
    )
  }
  const isUp = delta > 0
  const isFlat = delta === 0
  const Icon = isFlat ? Activity : isUp ? TrendingUp : TrendingDown
  return (
    <div className="rounded-xl border border-line-soft bg-surface-2 px-2.5 py-2">
      <p className="text-[9.5px] font-bold uppercase tracking-[.06em] text-faint">{label}</p>
      <p className="mono mt-0.5 flex items-center gap-1 text-[14px] font-bold tabnums text-ink">
        <Icon size={12} className="text-accent" />
        {isUp ? '+' : ''}
        {delta} kg
      </p>
    </div>
  )
}

function StreakCard({ weeks }) {
  return (
    <div
      className="flex items-center gap-3 rounded-2xl p-4 text-white shadow-card"
      style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-warm-1), var(--grad-warm-2))' }}
    >
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/20">
        <Flame size={22} />
      </div>
      <div>
        <p className="text-[13.5px] font-extrabold leading-tight">
          Llevás {weeks} {weeks === 1 ? 'semana' : 'semanas'} seguidas registrando
        </p>
        <p className="mt-0.5 text-[11px] on-ink-soft">
          La constancia es lo que hace que las proyecciones de abajo sean confiables.
        </p>
      </div>
    </div>
  )
}

function GoalCard({ measurements, state, dispatch }) {
  const target = parseFloat(state.goals.targetWeight)
  const proj = useMemo(
    () => (Number.isFinite(target) ? projectTarget(measurements, target) : null),
    [measurements, target]
  )
  const series = useMemo(() => bodyweightSeries(measurements), [measurements])
  const current = series.length ? series[series.length - 1].weight : null
  const first = series.length ? series[0].weight : null

  let pct = null
  if (Number.isFinite(target) && current != null && first != null && first !== target) {
    pct = Math.max(0, Math.min(100, ((first - current) / (first - target)) * 100))
  }

  return (
    <Card className="p-4">
      <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[.12em] text-accent">Análisis predictivo</p>
      <h2 className="mb-2 text-[15.5px] font-bold tracking-[-.01em]">Objetivo de peso</h2>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <Target size={14} className="text-accent" />
          <input
            inputMode="decimal"
            value={state.goals.targetWeight}
            onChange={(e) => dispatch({ type: 'SET_GOAL', patch: { targetWeight: e.target.value } })}
            placeholder="75"
            className="mono w-14 border-0 bg-transparent p-0 text-center text-[15px] tabnums focus:shadow-none"
            style={{ background: 'transparent', border: 'none' }}
          />
          <span className="text-[11px] text-muted">kg</span>
        </div>
        <Projection proj={proj} />
      </div>
      {pct != null && (
        <div className="mt-3">
          <ProgressBar pct={pct} tone="brand" />
          <p className="mt-1.5 text-[10.5px] text-muted">{round1(pct)}% del camino recorrido</p>
        </div>
      )}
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
    return <p className="flex-1 text-[11px] leading-snug text-success">Ya estás en tu objetivo (~{round1(proj.current)} kg).</p>
  if (proj.status === 'flat')
    return <p className="flex-1 text-[11px] leading-snug text-muted">Peso estable (~{round1(proj.current)} kg).</p>
  if (proj.status === 'diverging')
    return <p className="flex-1 text-[11px] leading-snug text-muted">Dirección contraria: {dir} {per} kg/sem.</p>
  return (
    <p className="flex-1 text-[11px] leading-snug text-ink">
      A <b>{per} kg/sem</b> llegás el <b className="text-accent">{proj.etaPretty}</b>{' '}
      <span className="text-muted">(~{round1(proj.weeks)} sem)</span>
    </p>
  )
}

function BmiCard({ measurements, state, dispatch }) {
  const [editingHeight, setEditingHeight] = useState(false)
  const height = state.goals.height
  const series = useMemo(() => bodyweightSeries(measurements), [measurements])
  const weight = series.length ? series[series.length - 1].weight : null
  const value = weight && height ? bmi(weight, height) : null
  const cat = bmiCategory(value)
  const latest = measurements[0]
  const lean = weight && latest?.bodyFat ? leanMass(weight, latest.bodyFat) : null

  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-[15.5px] font-bold tracking-[-.01em]">Índice de masa corporal</h2>
        <button
          onClick={() => setEditingHeight((v) => !v)}
          className="text-[10.5px] font-bold text-accent"
        >
          {height ? 'Editar altura' : 'Cargar altura'}
        </button>
      </div>

      {editingHeight && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-surface-2 p-2.5">
          <span className="text-[11px] text-muted">Tu altura</span>
          <input
            inputMode="decimal"
            value={height}
            onChange={(e) => dispatch({ type: 'SET_GOAL', patch: { height: e.target.value } })}
            placeholder="175"
            className="mono h-8 w-16 border-0 bg-transparent p-0 text-center text-[14px] tabnums focus:shadow-none"
          />
          <span className="text-[11px] text-muted">cm</span>
        </div>
      )}

      {value == null ? (
        <p className="text-[11.5px] leading-snug text-muted">
          Cargá tu altura y tu peso para calcular tu IMC automáticamente.
        </p>
      ) : (
        <>
          <div className="flex items-end gap-2">
            <span className="mono text-[26px] font-extrabold leading-none tabnums">{round1(value)}</span>
            <Tag tone={cat.tone === 'success' ? 'success' : cat.tone === 'danger' ? 'danger' : 'accent'}>
              {cat.label}
            </Tag>
          </div>
          <div className="relative mt-3 h-2 w-full overflow-hidden rounded-full" style={{
            backgroundImage: 'linear-gradient(90deg, var(--grad-warm-1), var(--grad-success-1) 35%, var(--grad-success-2) 55%, var(--grad-warm-1) 75%, var(--danger) 100%)',
          }}>
            <div
              className="absolute top-1/2 h-3.5 w-1.5 -translate-y-1/2 rounded-full bg-ink shadow-card"
              style={{ left: `calc(${Math.min(100, Math.max(0, cat.pct))}% - 3px)` }}
            />
          </div>
          <p className="mt-2 text-[11px] leading-snug text-muted">
            El IMC es solo una referencia general — no distingue músculo de grasa. Usalo junto al resto de tus medidas.
          </p>
          {lean != null && (
            <p className="mt-2 border-t border-line-soft pt-2 text-[11.5px] text-ink">
              Masa magra estimada: <b className="mono text-accent">{round1(lean)} kg</b>{' '}
              <span className="text-muted">(según tu último % de grasa)</span>
            </p>
          )}
        </>
      )}
    </Card>
  )
}

function WhrCard({ measurements }) {
  const latest = measurements[0]
  const ratio = latest ? whr(latest.waist, latest.hips) : null
  if (ratio == null) return null
  const cat = whrCategory(ratio)
  return (
    <Card className="p-4">
      <h2 className="mb-1 text-[15.5px] font-bold tracking-[-.01em]">Ratio cintura-cadera</h2>
      <p className="mb-2.5 text-[11.5px] leading-snug text-muted">
        Indicador general de distribución de grasa. Cuanto más bajo, mejor (referencia general, no diferencia sexo).
      </p>
      <div className="flex items-center gap-2">
        <span className="mono text-[22px] font-extrabold tabnums">{round1(ratio)}</span>
        <Tag tone={cat.tone === 'success' ? 'success' : cat.tone === 'danger' ? 'danger' : 'accent'}>
          {cat.label}
        </Tag>
      </div>
    </Card>
  )
}

// ============================================================
// MEDIDAS (grid interactivo por métrica)
// ============================================================
function MedidasTab({ measurements, latest }) {
  if (!latest) {
    return (
      <Empty icon={Ruler} title="Sin medidas cargadas" text="Registrá tu primera medición para ver cada métrica en detalle." />
    )
  }
  return (
    <div className="space-y-4">
      {CATEGORIES.map((cat) => {
        const fields = FIELDS.filter((f) => f.cat === cat.key && latest[f.key] !== undefined && latest[f.key] !== '')
        if (!fields.length) return null
        return (
          <div key={cat.key}>
            <p className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[.08em]" style={{ color: cat.color }}>
              {cat.label}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {fields.map((f) => (
                <MetricTile key={f.key} field={f} measurements={measurements} tone={cat.tone} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function MetricTile({ field, measurements, tone }) {
  const [open, setOpen] = useState(false)
  const c = useThemeColors()
  const trend = useMemo(() => fieldTrend(measurements, field.key), [measurements, field.key])
  if (!trend) return null
  const Icon = field.icon
  const delta = trend.deltaPrev

  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all ${open ? 'col-span-2' : ''}`}>
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2.5 p-3 text-left">
        <div
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white"
          style={{
            backgroundImage:
              tone === 'brand'
                ? 'linear-gradient(135deg, var(--grad-1), var(--grad-2))'
                : tone === 'cool'
                  ? 'linear-gradient(135deg, var(--grad-cool-1), var(--grad-cool-2))'
                  : tone === 'warm'
                    ? 'linear-gradient(135deg, var(--grad-warm-1), var(--grad-warm-2))'
                    : 'linear-gradient(135deg, var(--grad-success-1), var(--grad-success-2))',
          }}
        >
          <Icon size={15} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-bold uppercase tracking-[.04em] text-faint">{field.label}</p>
          <p className="mono text-[16px] font-extrabold leading-tight tabnums">
            {round1(trend.last)}
            <span className="ml-0.5 text-[10px] font-semibold text-faint">{field.unit}</span>
          </p>
        </div>
        <ChevronDown size={14} className={`shrink-0 text-faint transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="animate-fade border-t border-line-soft p-3">
          {trend.points < 2 ? (
            <p className="text-[11px] text-muted">Cargá otra medición de {field.label.toLowerCase()} para ver la curva.</p>
          ) : (
            <>
              <div className="h-[110px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend.series} margin={{ top: 4, right: 6, bottom: 0, left: -24 }}>
                    <Line type="monotone" dataKey="value" stroke={c.accent} strokeWidth={2} dot={{ r: 2.5, fill: c.accent, strokeWidth: 0 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-muted">
                {delta == null || delta === 0
                  ? 'Se mantuvo estable desde la medición anterior.'
                  : `${delta > 0 ? 'Subió' : 'Bajó'} ${Math.abs(delta)} ${field.unit} desde la medición anterior`}
                {trend.deltaTotal != null && trend.points > 2 && (
                  <> · {trend.deltaTotal > 0 ? '+' : ''}{trend.deltaTotal} {field.unit} desde el inicio</>
                )}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================
// RADAR / EQUILIBRIO
// ============================================================
function RadarTab({ measurements }) {
  const c = useThemeColors()
  const data = useMemo(() => radarData(measurements), [measurements])

  if (!data) {
    return <Empty icon={Target} title="Sin medidas" text="Cargá medidas antropométricas para ver tu equilibrio físico." />
  }

  const ratioText =
    data.ratio == null
      ? null
      : data.ratio > 1.15
        ? 'Tu tren superior está bastante más desarrollado que el inferior.'
        : data.ratio < 0.9
          ? 'Tu tren inferior está bastante más desarrollado que el superior.'
          : 'Tenés un buen equilibrio entre tren superior e inferior.'

  return (
    <Card className="p-4">
      <h2 className="mb-1 text-[15.5px] font-bold tracking-[-.01em]">Equilibrio físico</h2>
      <p className="mb-3 text-[11.5px] leading-snug text-muted">
        Compara tu tren superior (hombros, pecho, brazos) con el inferior (piernas, cadera).
      </p>
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data.data} outerRadius="72%">
            <PolarGrid stroke={c.line} />
            <PolarAngleAxis dataKey="axis" tick={{ fill: c.muted, fontSize: 9 }} />
            <PolarRadiusAxis tick={false} axisLine={false} />
            {data.hasBaseline && (
              <Radar name="Inicial" dataKey="Inicial" stroke={c.faint} fill={c.faint} fillOpacity={0.14} />
            )}
            <Radar name="Actual" dataKey="Actual" stroke={c['accent-2'] || c.accent} fill={c['accent-2'] || c.accent} fillOpacity={0.32} />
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
            Sup/inf: <b className="mono text-ink">{round1(data.ratio)}</b>
          </span>
        )}
      </div>
      {ratioText && (
        <p className="mt-2.5 rounded-xl border border-line-soft bg-surface-2 px-3 py-2.5 text-[11.5px] leading-snug text-ink">
          {ratioText}
        </p>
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

// ============================================================
// HISTORIAL
// ============================================================
function HistorialTab({ measurements, onDelete }) {
  if (measurements.length === 0) {
    return <Empty icon={Target} title="Sin mediciones" text="Cargá tu primera medición para ver proyecciones." />
  }
  return (
    <ul className="space-y-2.5">
      {measurements.map((m) => (
        <HistoryRow key={m.id} m={m} onDelete={() => onDelete(m.id)} />
      ))}
    </ul>
  )
}

function HistoryRow({ m, onDelete }) {
  const fields = FIELDS.filter((f) => m[f.key] !== undefined && m[f.key] !== '')
  const w = m.weight
  return (
    <Card className="p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-bold">{prettyDate(m.date)}</p>
          {w && (
            <p className="mono mt-0.5 text-[18px] font-extrabold leading-none tabnums">
              {w}
              <span className="ml-0.5 text-[10px] font-semibold text-faint">kg</span>
            </p>
          )}
        </div>
        <button
          onClick={onDelete}
          className="grid h-7 w-7 place-items-center rounded-lg border border-line text-faint active:text-danger"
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
              <span key={f.key} className="rounded-full bg-line-soft px-2 py-1 text-[10px] font-medium text-muted">
                {f.label} <b className="mono text-ink">{m[f.key]}</b>
              </span>
            ))}
        </div>
      )}
    </Card>
  )
}

// ============================================================
// NUEVA MEDICIÓN (bottom sheet)
// ============================================================
function NewMeasurementModal({ latest, onClose, onSave }) {
  const [form, setForm] = useState({ date: todayISO() })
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
  }

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex items-end justify-center sm:items-center"
      style={{ height: '100dvh' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="animate-pop relative z-10 max-h-[86dvh] w-full max-w-app overflow-y-auto rounded-t-[24px] border border-line bg-surface p-4 shadow-glow sm:rounded-[24px]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[15.5px] font-bold tracking-[-.01em]">Nueva medición</h2>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted" aria-label="Cerrar">
            <X size={15} />
          </button>
        </div>

        <div className="mb-3">
          <Field label="Fecha">
            <input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              className="h-10 w-full px-2.5 text-[13px]"
            />
          </Field>
        </div>

        {CATEGORIES.map((cat) => (
          <div key={cat.key} className="mb-3.5">
            <p className="mb-2 text-[9.5px] font-bold uppercase tracking-[.08em] text-faint">{cat.label}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {FIELDS.filter((f) => f.cat === cat.key).map((f) => (
                <Field key={f.key} label={`${f.label} (${f.unit})`}>
                  <input
                    inputMode="decimal"
                    value={form[f.key] ?? ''}
                    onChange={(e) => set(f.key, e.target.value)}
                    placeholder={latest?.[f.key] ? String(latest[f.key]) : '–'}
                    className="mono h-10 w-full px-2.5 text-center text-[14px] tabnums"
                  />
                </Field>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={save}
          className="mt-1 w-full rounded-xl py-3.5 text-[13px] font-bold text-white active:scale-[.99]"
          style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
        >
          Guardar medición
        </button>
      </div>
    </div>
  )
}
