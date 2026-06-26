// ============================================================
// Selectores de analitica: derivan metricas de los logs y las
// mediciones. Funciones puras sobre el estado.
// ============================================================
import { allEntries, MUSCLES } from '../data/routine.js'
import {
  addDays,
  best1RM,
  daysBetween,
  exerciseVolume,
  isoKey,
  linearRegression,
  parseISO,
  prettyDate,
  todayISO,
  topWeight,
  weekStart,
} from './calc.js'

// Indice id de entry -> metadata original (muscle se mantiene aunque
// se haga swap, para conservar la continuidad estadistica).
export const ENTRY_INDEX = (() => {
  const map = new Map()
  for (const e of allEntries()) map.set(e.id, e)
  return map
})()

export const KEY_ENTRIES = allEntries().filter((e) => e.key)

/** Indice combinado: ejercicios fijos + custom (para que su volumen cuente). */
export function buildEntryIndex(daysOrCustom, customExercises) {
  // Backward compat: si el primer arg es un objeto plano (no array), es customExercises
  if (daysOrCustom && !Array.isArray(daysOrCustom)) {
    customExercises = daysOrCustom
    daysOrCustom = null
  }
  const base = daysOrCustom ? new Map(allEntries(daysOrCustom).map(e => [e.id, e])) : new Map(ENTRY_INDEX)
  for (const list of Object.values(customExercises || {})) {
    for (const c of list || []) base.set(c.id, c)
  }
  return base
}

/** Ejercicios custom aplanados (para selects de analitica). */
export function customEntries(customExercises = {}) {
  const out = []
  for (const [dayId, list] of Object.entries(customExercises)) {
    for (const c of list || []) out.push({ ...c, dayId })
  }
  return out
}

/** Sesiones como array ordenado ascendente por fecha. */
export function sessionList(logs) {
  return Object.entries(logs)
    .map(([date, s]) => ({ date, ...s }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
}

/** Ultima sesion del mismo dia de rutina anterior a `beforeDate`. */
export function previousSession(logs, dayId, beforeDate) {
  let best = null
  for (const [date, s] of Object.entries(logs)) {
    if (s.dayId !== dayId) continue
    if (date >= beforeDate) continue
    if (!s.sets || !Object.keys(s.sets).length) continue
    if (!best || date > best.date) best = { date, ...s }
  }
  return best
}

function withinRange(date, days) {
  if (days == null) return true
  return daysBetween(date, todayISO()) <= days
}

/** Distribucion de volumen por grupo muscular en un rango (dias o null=todo). */
export function muscleVolume(logs, days = null, index = ENTRY_INDEX) {
  const totals = {}
  for (const [date, s] of Object.entries(logs)) {
    if (!s.sets || !withinRange(date, days)) continue
    for (const [entryId, sets] of Object.entries(s.sets)) {
      const meta = index.get(entryId)
      if (!meta) continue
      const vol = exerciseVolume(sets)
      if (vol <= 0) continue
      totals[meta.muscle] = (totals[meta.muscle] || 0) + vol
    }
  }
  return Object.entries(totals)
    .map(([key, value]) => ({ key, label: MUSCLES[key]?.label || key, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
}

/** Serie temporal de un ejercicio: 1RM estimado, volumen y peso top por sesion. */
export function exerciseProgress(logs, entryId) {
  return sessionList(logs)
    .map((s) => {
      const sets = s.sets?.[entryId]
      if (!sets || !sets.length) return null
      const vol = exerciseVolume(sets)
      const e1rm = best1RM(sets)
      if (vol <= 0 && e1rm <= 0) return null
      return {
        date: s.date,
        label: prettyDate(s.date),
        e1rm: Math.round(e1rm * 10) / 10,
        volume: Math.round(vol),
        top: topWeight(sets),
      }
    })
    .filter(Boolean)
}

/** Serie de peso corporal a partir de mediciones. */
export function bodyweightSeries(measurements) {
  return measurements
    .filter((m) => Number.isFinite(parseFloat(m.weight)))
    .map((m) => ({ date: m.date, label: prettyDate(m.date), weight: parseFloat(m.weight) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
}

/**
 * Analisis predictivo: regresion sobre el peso de las ultimas 4 semanas
 * para proyectar cuando se alcanza `target`.
 */
export function projectTarget(measurements, target) {
  const series = bodyweightSeries(measurements)
  if (series.length < 2) return { status: 'insufficient' }
  const latest = series[series.length - 1]
  const cutoff = addDays(latest.date, -28)
  let pts = series.filter((p) => p.date >= cutoff)
  if (pts.length < 2) pts = series.slice(-4) // fallback: ultimas 4 mediciones
  if (pts.length < 2) return { status: 'insufficient' }

  const base = pts[0].date
  const reg = linearRegression(pts.map((p) => ({ x: daysBetween(base, p.date), y: p.y ?? p.weight })))
  if (!reg) return { status: 'insufficient' }

  const xLatest = daysBetween(base, latest.date)
  const yLatest = reg.slope * xLatest + reg.intercept
  const perWeek = reg.slope * 7
  const tol = 0.2

  if (Math.abs(yLatest - target) <= tol) {
    return { status: 'reached', current: latest.weight, perWeek, r2: reg.r2 }
  }
  if (Math.abs(reg.slope) < 0.002) {
    return { status: 'flat', current: latest.weight, perWeek, r2: reg.r2 }
  }
  const daysNeeded = (target - yLatest) / reg.slope
  if (daysNeeded < 0) {
    return { status: 'diverging', current: latest.weight, perWeek, r2: reg.r2 }
  }
  const eta = addDays(latest.date, Math.round(daysNeeded))
  return {
    status: 'ok',
    current: latest.weight,
    target,
    perWeek,
    weeks: daysNeeded / 7,
    days: Math.round(daysNeeded),
    eta,
    etaPretty: prettyDate(eta),
    r2: reg.r2,
    points: pts.length,
  }
}

/** Datos para el radar: snapshot inicial vs actual de medidas antropometricas. */
const RADAR_AXES = [
  { key: 'shoulders', label: 'Hombros', zone: 'sup' },
  { key: 'chest', label: 'Pecho', zone: 'sup' },
  { key: 'biceps', label: 'Bíceps', zone: 'sup' },
  { key: 'neck', label: 'Cuello', zone: 'sup' },
  { key: 'waist', label: 'Cintura', zone: 'inf' },
  { key: 'hips', label: 'Cadera', zone: 'inf' },
  { key: 'quads', label: 'Cuádriceps', zone: 'inf' },
  { key: 'calves', label: 'Gemelos', zone: 'inf' },
]

export function radarData(measurements) {
  const withAny = measurements
    .filter((m) => RADAR_AXES.some((a) => Number.isFinite(parseFloat(m[a.key]))))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
  if (!withAny.length) return null
  const latest = withAny[withAny.length - 1]
  const first = withAny[0]
  const hasBaseline = withAny.length > 1

  const data = RADAR_AXES.map((a) => {
    const actual = parseFloat(latest[a.key])
    const inicial = parseFloat(first[a.key])
    return {
      axis: a.label,
      Actual: Number.isFinite(actual) ? actual : 0,
      Inicial: Number.isFinite(inicial) ? inicial : 0,
    }
  })

  // Indice de equilibrio superior/inferior (suma de medidas por zona, actual)
  const sum = (zone) =>
    RADAR_AXES.filter((a) => a.zone === zone).reduce((acc, a) => {
      const v = parseFloat(latest[a.key])
      return acc + (Number.isFinite(v) ? v : 0)
    }, 0)
  const sup = sum('sup')
  const inf = sum('inf')
  const ratio = inf > 0 ? sup / inf : null

  return { data, hasBaseline, ratio, sup, inf, latestDate: latest.date }
}

/** Dashboard de recuperacion: conteo de dias por estado y descanso. */
export function recoveryStats(logs) {
  const today = todayISO()
  const count = (days) => {
    const acc = { Entreno: 0, Cardio: 0, Rest: 0 }
    for (const [date, s] of Object.entries(logs)) {
      if (daysBetween(date, today) > days || daysBetween(date, today) < 0) continue
      const st = s.status || 'Entreno'
      if (acc[st] != null) acc[st] += 1
    }
    return acc
  }
  // Ultimo dia entrenado (Entreno o Cardio)
  let lastTrained = null
  for (const [date, s] of Object.entries(logs)) {
    const st = s.status || 'Entreno'
    if (st === 'Entreno' || st === 'Cardio') {
      if (!lastTrained || date > lastTrained) lastTrained = date
    }
  }
  const last7 = count(7)
  const last30 = count(30)
  const restSince = lastTrained ? daysBetween(lastTrained, today) : null
  return { last7, last30, lastTrained, restSince }
}

/** Sobrecarga progresiva: peso top por semana de los ejercicios clave. */
export function progressiveOverload(logs, days) {
  const entries = days ? allEntries(days).filter(e => e.key) : KEY_ENTRIES
  return entries.map((entry) => {
    const byWeek = new Map()
    for (const [date, s] of Object.entries(logs)) {
      const sets = s.sets?.[entry.id]
      if (!sets || !sets.length) continue
      const tw = topWeight(sets)
      const e1 = best1RM(sets)
      if (tw <= 0 && e1 <= 0) continue
      const wk = weekStart(date)
      const prev = byWeek.get(wk)
      if (!prev || tw > prev.top) byWeek.set(wk, { week: wk, top: tw, e1rm: e1 })
    }
    const weeks = Array.from(byWeek.values()).sort((a, b) => (a.week < b.week ? -1 : 1))
    let delta = null
    if (weeks.length >= 2) {
      const a = weeks[weeks.length - 2].top
      const b = weeks[weeks.length - 1].top
      if (a > 0) delta = ((b - a) / a) * 100
    }
    return {
      id: entry.id,
      name: entry.name,
      muscle: entry.muscle,
      weeks,
      current: weeks.length ? weeks[weeks.length - 1].top : null,
      delta,
    }
  }).filter((r) => r.weeks.length)
}

/** Color estable por grupo muscular (para pie/leyendas). */
export const MUSCLE_COLORS = {
  hombros: '#355C7D',
  espalda: '#5C7D9A',
  pecho: '#6B8E9E',
  biceps: '#8AA9BD',
  triceps: '#A7C0CF',
  antebrazo: '#C2D4DD',
  cuadriceps: '#4A6E8A',
  femoral: '#7A9CB0',
  gluteo: '#9DB8C7',
  gemelos: '#B6CAD5',
  core: '#2E4B63',
}

export const muscleColor = (key) => MUSCLE_COLORS[key] || '#8AA9BD'

export { isoKey, parseISO }
