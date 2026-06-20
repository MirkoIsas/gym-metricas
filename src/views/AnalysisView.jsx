import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Activity, BarChart3, Flame, TrendingDown, TrendingUp } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import {
  bodyweightSeries,
  buildEntryIndex,
  customEntries,
  exerciseProgress,
  muscleColor,
  muscleVolume,
  progressiveOverload,
  recoveryStats,
} from '../lib/analytics.js'
import { allEntries, MUSCLES } from '../data/routine.js'
import { fmtVolume, round1 } from '../lib/calc.js'
import { useThemeColors } from '../hooks/useThemeColors.js'
import { Card, Empty, SectionTitle, Segmented } from '../components/ui.jsx'

export default function AnalysisView() {
  const { state } = useApp()
  return (
    <div className="mx-auto min-h-screen max-w-app px-4 pt-6">
      <header className="mb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[.16em] text-accent">
          Análisis & gestión
        </p>
        <h1 className="text-[26px] font-bold leading-tight tracking-[-.02em]">Tu progreso, medido.</h1>
      </header>

      <RecoveryCard logs={state.logs} />
      <ProgressCard logs={state.logs} measurements={state.measurements} custom={state.customExercises} />
      <VolumeCard logs={state.logs} index={buildEntryIndex(state.customExercises)} />
      <OverloadCard logs={state.logs} />
      <div className="pb-4" />
    </div>
  )
}

// ---------- Dashboard de recuperación ----------
function RecoveryCard({ logs }) {
  const stats = useMemo(() => recoveryStats(logs), [logs])
  const { last7, last30, restSince } = stats
  const trained7 = last7.Entreno + last7.Cardio

  return (
    <Card className="mb-4 p-4">
      <SectionTitle eyebrow="Dashboard de recuperación" title="Entreno vs. descanso" />
      <div className="grid grid-cols-3 gap-2">
        <Kpi value={last7.Entreno} label="Entrenos 7d" tone="ink" />
        <Kpi value={last7.Cardio} label="Cardio 7d" tone="accent" />
        <Kpi value={last7.Rest} label="Rest 7d" tone="muted" />
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-line-soft bg-paper px-3 py-2.5 text-[12.5px]">
        <Flame size={16} className="text-accent" />
        {restSince == null ? (
          <span className="text-muted">Sin entrenamientos registrados todavía.</span>
        ) : restSince === 0 ? (
          <span className="text-ink">Entrenaste hoy. {overloadHint(trained7)}</span>
        ) : (
          <span className="text-ink">
            Hace <b>{restSince}</b> {restSince === 1 ? 'día' : 'días'} sin entrenar. {overloadHint(trained7)}
          </span>
        )}
      </div>
      <p className="mt-2 text-[11.5px] text-faint">
        Últimos 30 días · {last30.Entreno} entrenos · {last30.Cardio} cardio · {last30.Rest} descansos
      </p>
    </Card>
  )
}

function overloadHint(trained7) {
  if (trained7 >= 6) return 'Ojo con el sobreentrenamiento: sumá un descanso.'
  if (trained7 === 0) return 'Toca volver a la carga.'
  return 'Buen equilibrio de carga.'
}

function Kpi({ value, label, tone }) {
  const tones = {
    ink: 'text-ink',
    accent: 'text-accent',
    muted: 'text-muted',
  }
  return (
    <div className="rounded-xl border border-line-soft bg-paper px-2 py-3 text-center">
      <div className={`mono text-[24px] font-medium leading-none tabnums ${tones[tone]}`}>{value}</div>
      <div className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[.08em] text-faint">
        {label}
      </div>
    </div>
  )
}

// ---------- Progreso (línea) ----------
function ProgressCard({ logs, measurements, custom }) {
  const c = useThemeColors()
  const options = useMemo(() => {
    const exs = [...allEntries(), ...customEntries(custom)].filter(
      (e) => exerciseProgress(logs, e.id).length > 0
    )
    return [{ id: '__bw__', name: 'Peso corporal', unit: 'kg' }, ...exs]
  }, [logs, custom])
  const [sel, setSel] = useState('__bw__')

  const isBw = sel === '__bw__'
  const data = useMemo(() => {
    if (isBw) return bodyweightSeries(measurements).map((p) => ({ label: p.label, value: p.weight }))
    return exerciseProgress(logs, sel).map((p) => ({ label: p.label, value: p.e1rm }))
  }, [isBw, sel, logs, measurements])

  const metricLabel = isBw ? 'Peso corporal (kg)' : '1RM estimado (kg)'

  return (
    <Card className="mb-4 p-4">
      <SectionTitle eyebrow="Progreso de cargas" title="Evolución" />
      <select
        value={sel}
        onChange={(e) => setSel(e.target.value)}
        className="mb-3 h-10 w-full px-3 text-[13.5px]"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>

      {data.length < 2 ? (
        <Empty
          icon={TrendingUp}
          title="Faltan datos"
          text={isBw ? 'Cargá al menos 2 mediciones de peso.' : 'Registrá este ejercicio en 2+ sesiones para ver la curva.'}
        />
      ) : (
        <>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid stroke={c['line-soft']} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: c.faint, fontSize: 9 }} tickLine={false} axisLine={{ stroke: c.line }} minTickGap={18} />
                <YAxis tick={{ fill: c.faint, fontSize: 10 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} width={42} />
                <Tooltip
                  contentStyle={{
                    background: c.surface,
                    border: `1px solid ${c.line}`,
                    borderRadius: 10,
                    fontSize: 12,
                    color: c.ink,
                  }}
                  labelStyle={{ color: c.muted }}
                  formatter={(v) => [round1(v), metricLabel]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={c.accent}
                  strokeWidth={2.4}
                  dot={{ r: 3, fill: c.accent, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-center text-[11px] text-faint">{metricLabel}</p>
        </>
      )}
    </Card>
  )
}

// ---------- Volumen por grupo (torta) ----------
const RANGE_OPTS = [
  { value: 7, label: '7 días' },
  { value: 30, label: '30 días' },
  { value: null, label: 'Todo' },
]

function VolumeCard({ logs, index }) {
  const c = useThemeColors()
  const [range, setRange] = useState(30)
  const data = useMemo(() => muscleVolume(logs, range, index), [logs, range, index])
  const total = data.reduce((a, d) => a + d.value, 0)

  return (
    <Card className="mb-4 p-4">
      <SectionTitle eyebrow="Distribución de volumen" title="Por grupo muscular" />
      <Segmented
        options={RANGE_OPTS.map((o) => ({ value: String(o.value), label: o.label }))}
        value={String(range)}
        onChange={(v) => setRange(v === 'null' ? null : Number(v))}
        size="sm"
      />
      {data.length === 0 ? (
        <div className="mt-3">
          <Empty icon={BarChart3} title="Sin volumen registrado" text="Cargá peso y reps en tus ejercicios para ver el reparto por músculo." />
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-3">
          <div className="h-[170px] w-[150px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={38}
                  outerRadius={70}
                  paddingAngle={2}
                  stroke={c.surface}
                  strokeWidth={2}
                >
                  {data.map((d) => (
                    <Cell key={d.key} fill={muscleColor(d.key)} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: c.surface,
                    border: `1px solid ${c.line}`,
                    borderRadius: 10,
                    fontSize: 12,
                    color: c.ink,
                  }}
                  formatter={(v, n) => [`${fmtVolume(v)} kg`, n]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="min-w-0 flex-1 space-y-1.5">
            {data.map((d) => (
              <li key={d.key} className="flex items-center gap-2 text-[12.5px]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: muscleColor(d.key) }} />
                <span className="min-w-0 flex-1 truncate text-ink">{d.label}</span>
                <span className="mono shrink-0 tabnums text-muted">
                  {total ? Math.round((d.value / total) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

// ---------- Sobrecarga progresiva (tabla) ----------
function OverloadCard({ logs }) {
  const rows = useMemo(() => progressiveOverload(logs), [logs])

  return (
    <Card className="mb-5 p-4">
      <SectionTitle eyebrow="Sobrecarga progresiva" title="Ejercicios clave" />
      {rows.length === 0 ? (
        <Empty icon={Activity} title="Sin datos de cargas" text="Registrá los ejercicios clave (dorsalera, press, prensa, remo, peso muerto) en varias semanas." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line-soft">
          <div className="grid grid-cols-[1fr_64px_64px] bg-paper px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[.08em] text-faint">
            <span>Ejercicio</span>
            <span className="text-right">Top kg</span>
            <span className="text-right">Δ semana</span>
          </div>
          <ul>
            {rows.map((r) => (
              <li
                key={r.id}
                className="grid grid-cols-[1fr_64px_64px] items-center border-t border-line-soft px-3 py-2.5"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-[13px] font-medium leading-tight">{r.name}</p>
                  <p className="text-[10px] uppercase tracking-[.06em] text-faint">
                    {MUSCLES[r.muscle]?.label} · {r.weeks.length} sem
                  </p>
                </div>
                <span className="mono text-right text-[14px] tabnums">{r.current ?? '–'}</span>
                <span className="text-right">
                  <Delta delta={r.delta} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

function Delta({ delta }) {
  if (delta == null)
    return <span className="mono text-[12.5px] text-faint">—</span>
  const up = delta >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={`inline-flex items-center justify-end gap-0.5 mono text-[12.5px] tabnums ${up ? 'text-accent' : 'text-muted'}`}>
      <Icon size={12} />
      {up ? '+' : ''}
      {round1(delta)}%
    </span>
  )
}
