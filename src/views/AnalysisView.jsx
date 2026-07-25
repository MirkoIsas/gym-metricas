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
import { Activity, BarChart3, Flame, LineChart as LineChartIcon, TrendingDown, TrendingUp } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { useRoutine } from '../hooks/useRoutine.js'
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
import { Card, Empty, Hero, SectionTitle, Segmented } from '../components/ui.jsx'

export default function AnalysisView() {
  const { state } = useApp()
  const { days } = useRoutine()
  return (
    <div className="mx-auto min-h-screen max-w-app px-3.5 pt-4">
      <Hero
        eyebrow="Analítica"
        title="Tu progreso"
        subtitle="Volumen, recuperación y sobrecarga progresiva, todo en un vistazo."
        icon={LineChartIcon}
        tone="cool"
      />

      <RecoveryCard logs={state.logs} />
      <ProgressCard logs={state.logs} measurements={state.measurements} custom={state.customExercises} days={days} />
      <VolumeCard logs={state.logs} index={buildEntryIndex(days, state.customExercises)} />
      <OverloadCard logs={state.logs} days={days} />
      <div className="pb-5" />
    </div>
  )
}

function RecoveryCard({ logs }) {
  const stats = useMemo(() => recoveryStats(logs), [logs])
  const { last7, last30, restSince } = stats
  const trained7 = last7.Entreno + last7.Cardio

  return (
    <Card className="mb-4 p-4">
      <SectionTitle title="Recuperación" description="Cuántos días entrenaste vs. descansaste últimamente." />
      <div className="grid grid-cols-3 gap-2">
        <Kpi value={last7.Entreno} label="Entrenos 7d" tone="brand" />
        <Kpi value={last7.Cardio} label="Cardio 7d" tone="cool" />
        <Kpi value={last7.Rest} label="Rest 7d" tone="warm" />
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-line-soft bg-surface-2 px-2.5 py-2.5 text-[11.5px]">
        <Flame size={15} className="shrink-0 text-accent-3" />
        {restSince == null ? (
          <span className="text-muted">Sin entrenamientos registrados.</span>
        ) : restSince === 0 ? (
          <span className="text-ink">Entrenaste hoy. {overloadHint(trained7)}</span>
        ) : (
          <span className="text-ink">
            Hace <b>{restSince}</b> {restSince === 1 ? 'día' : 'días'} sin entrenar. {overloadHint(trained7)}
          </span>
        )}
      </div>
      <p className="mt-2 text-[10px] text-faint">
        Últimos 30 días · {last30.Entreno} entrenos · {last30.Cardio} cardio · {last30.Rest} descansos
      </p>
    </Card>
  )
}

function overloadHint(trained7) {
  if (trained7 >= 6) return 'Sumá un descanso.'
  if (trained7 === 0) return 'Toca volver.'
  return 'Buen equilibrio.'
}

function Kpi({ value, label, tone }) {
  const grad =
    tone === 'brand'
      ? 'linear-gradient(135deg, var(--grad-1), var(--grad-2))'
      : tone === 'cool'
        ? 'linear-gradient(135deg, var(--grad-cool-1), var(--grad-cool-2))'
        : 'linear-gradient(135deg, var(--grad-warm-1), var(--grad-warm-2))'
  return (
    <div className="rounded-xl p-2.5 text-center text-white shadow-card" style={{ backgroundImage: grad }}>
      <div className="mono text-[21px] font-extrabold leading-none tabnums">{value}</div>
      <div className="mt-1 text-[8px] font-bold uppercase tracking-[.06em] on-ink-soft">
        {label}
      </div>
    </div>
  )
}

function ProgressCard({ logs, measurements, custom, days }) {
  const c = useThemeColors()
  const options = useMemo(() => {
    const exs = [...allEntries(days), ...customEntries(custom)].filter(
      (e) => exerciseProgress(logs, e.id).length > 0
    )
    return [{ id: '__bw__', name: 'Peso corporal', unit: 'kg' }, ...exs]
  }, [logs, custom, days])
  const [sel, setSel] = useState('__bw__')

  const isBw = sel === '__bw__'
  const data = useMemo(() => {
    if (isBw) return bodyweightSeries(measurements).map((p) => ({ label: p.label, value: p.weight }))
    return exerciseProgress(logs, sel).map((p) => ({ label: p.label, value: p.e1rm }))
  }, [isBw, sel, logs, measurements])

  const metricLabel = isBw ? 'Peso (kg)' : '1RM est. (kg)'

  return (
    <Card className="mb-4 p-4">
      <SectionTitle title="Evolución" description="Cómo cambió tu fuerza o tu peso corporal con el tiempo." />
      <select
        value={sel}
        onChange={(e) => setSel(e.target.value)}
        className="mb-2.5 h-10 w-full px-2.5 text-[13px] font-medium"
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
          text={isBw ? 'Cargá al menos 2 mediciones de peso.' : 'Registrá 2+ sesiones para ver la curva.'}
        />
      ) : (
        <>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 4, right: 6, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={c['line-soft']} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: c.faint, fontSize: 8 }} tickLine={false} axisLine={{ stroke: c.line }} minTickGap={18} />
                <YAxis tick={{ fill: c.faint, fontSize: 9 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} width={38} />
                <Tooltip
                  contentStyle={{
                    background: c.surface,
                    border: `1px solid ${c.line}`,
                    borderRadius: 12,
                    fontSize: 11,
                    color: c.ink,
                  }}
                  labelStyle={{ color: c.muted }}
                  formatter={(v) => [round1(v), metricLabel]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={c.accent}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: c.accent, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1.5 text-center text-[10px] text-faint">{metricLabel}</p>
        </>
      )}
    </Card>
  )
}

const RANGE_OPTS = [
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: null, label: 'Todo' },
]

function VolumeCard({ logs, index }) {
  const c = useThemeColors()
  const [range, setRange] = useState(30)
  const data = useMemo(() => muscleVolume(logs, range, index), [logs, range, index])
  const total = data.reduce((a, d) => a + d.value, 0)

  return (
    <Card className="mb-4 p-4">
      <SectionTitle title="Volumen por músculo" description="Qué grupos musculares trabajaste más en el período elegido." />
      <Segmented
        options={RANGE_OPTS.map((o) => ({ value: String(o.value), label: o.label }))}
        value={String(range)}
        onChange={(v) => setRange(v === 'null' ? null : Number(v))}
        size="sm"
      />
      {data.length === 0 ? (
        <div className="mt-2.5">
          <Empty icon={BarChart3} title="Sin volumen" text="Cargá peso y reps para ver el reparto." />
        </div>
      ) : (
        <div className="mt-2.5 flex items-center gap-2.5">
          <div className="h-[150px] w-[130px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={32}
                  outerRadius={60}
                  paddingAngle={3}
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
                    borderRadius: 12,
                    fontSize: 11,
                    color: c.ink,
                  }}
                  formatter={(v, n) => [`${fmtVolume(v)} kg`, n]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="min-w-0 flex-1 space-y-1.5">
            {data.map((d) => (
              <li key={d.key} className="flex items-center gap-1.5 text-[11.5px]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: muscleColor(d.key) }} />
                <span className="min-w-0 flex-1 truncate text-ink">{d.label}</span>
                <span className="mono shrink-0 tabnums font-bold text-muted">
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

function OverloadCard({ logs, days }) {
  const rows = useMemo(() => progressiveOverload(logs, days), [logs, days])

  return (
    <Card className="mb-4 p-4">
      <SectionTitle title="Sobrecarga progresiva" description="Cuánto subió tu peso máximo, semana a semana, en los ejercicios clave." />
      {rows.length === 0 ? (
        <Empty icon={Activity} title="Sin datos" text="Registrá ejercicios clave en varias semanas." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line-soft">
          <div className="grid grid-cols-[1fr_64px_64px] bg-surface-2 px-2.5 py-2 text-[8px] font-bold uppercase tracking-[.06em] text-faint">
            <span>Ejercicio</span>
            <span className="text-right">Peso máx</span>
            <span className="text-right">Cambio</span>
          </div>
          <ul>
            {rows.map((r) => (
              <li
                key={r.id}
                className="grid grid-cols-[1fr_64px_64px] items-center border-t border-line-soft px-2.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2 pr-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: muscleColor(r.muscle) }} />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold leading-tight">{r.name}</p>
                    <p className="text-[9px] uppercase tracking-[.04em] text-faint">
                      {MUSCLES[r.muscle]?.label} · {r.weeks.length} sem
                    </p>
                  </div>
                </div>
                <span className="mono text-right text-[13.5px] font-bold tabnums">{r.current ?? '–'}</span>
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
    return <span className="mono text-[11px] text-faint">—</span>
  const up = delta >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={`inline-flex items-center justify-end gap-0.5 mono text-[11px] font-bold tabnums ${up ? 'text-success' : 'text-muted'}`}>
      <Icon size={10} />
      {up ? '+' : ''}
      {round1(delta)}%
    </span>
  )
}
