// ============================================================
// Calculos puros: volumen, 1RM, regresion lineal y utilidades
// de fecha. Sin dependencias externas.
// ============================================================

export const pad2 = (n) => String(n).padStart(2, '0')

/** Clave ISO local (YYYY-MM-DD) de una fecha. */
export function isoKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export const todayISO = () => isoKey(new Date())

/** Parsea una clave YYYY-MM-DD como fecha local (sin desfase UTC). */
export function parseISO(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, days) {
  const dt = parseISO(key)
  dt.setDate(dt.getDate() + days)
  return isoKey(dt)
}

/** Diferencia en dias enteros entre dos claves (b - a). */
export function daysBetween(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / 86400000)
}

const WEEKDAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const MONTHS_ES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
]

export function prettyDate(key) {
  const d = parseISO(key)
  return `${d.getDate()} ${MONTHS_ES[d.getMonth()]} ${d.getFullYear()}`
}

export function weekdayName(key) {
  return WEEKDAYS_ES[parseISO(key).getDay()]
}

/** Lunes (inicio de semana) de la fecha dada. */
export function weekStart(key) {
  const d = parseISO(key)
  const dow = (d.getDay() + 6) % 7 // 0 = lunes
  d.setDate(d.getDate() - dow)
  return isoKey(d)
}

// ---------- Metricas de entrenamiento ----------

const num = (v) => {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

/** Una serie cuenta como "hecha" si tiene reps (con o sin peso). */
export function isSetDone(set) {
  return set && num(set.reps) > 0
}

/** Volumen de una serie = reps × peso. */
export function setVolume(set) {
  return num(set.weight) * num(set.reps)
}

/** Volumen total de un ejercicio = Σ (reps × peso). */
export function exerciseVolume(sets = []) {
  return sets.reduce((acc, s) => acc + setVolume(s), 0)
}

/** 1RM estimado (Epley): peso × (1 + reps/30). Devuelve el mejor de las series. */
export function epley(weight, reps) {
  const w = num(weight)
  const r = num(reps)
  if (w <= 0 || r <= 0) return 0
  return w * (1 + r / 30)
}

export function best1RM(sets = []) {
  return sets.reduce((max, s) => Math.max(max, epley(s.weight, s.reps)), 0)
}

export function topWeight(sets = []) {
  return sets.reduce((max, s) => Math.max(max, num(s.weight)), 0)
}

export function totalReps(sets = []) {
  return sets.reduce((acc, s) => acc + num(s.reps), 0)
}

export function doneSets(sets = []) {
  return sets.filter(isSetDone).length
}

export const round1 = (n) => Math.round(n * 10) / 10
export const round0 = (n) => Math.round(n)

// ---------- Antropometria ----------

/** IMC = peso(kg) / altura(m)^2. Devuelve null si faltan datos válidos. */
export function bmi(weightKg, heightCm) {
  const w = parseFloat(weightKg)
  const h = parseFloat(heightCm)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null
  return w / (h / 100) ** 2
}

/** Masa magra estimada = peso × (1 − %grasa/100). */
export function leanMass(weightKg, bodyFatPct) {
  const w = parseFloat(weightKg)
  const f = parseFloat(bodyFatPct)
  if (!Number.isFinite(w) || !Number.isFinite(f) || w <= 0) return null
  return w * (1 - f / 100)
}

/** Ratio cintura/cadera. */
export function whr(waistCm, hipsCm) {
  const w = parseFloat(waistCm)
  const h = parseFloat(hipsCm)
  if (!Number.isFinite(w) || !Number.isFinite(h) || h <= 0) return null
  return w / h
}

/** Formatea numeros grandes de volumen (kg). */
export function fmtVolume(n) {
  if (n >= 1000) return `${round1(n / 1000)}k`
  return String(round0(n))
}

// ---------- Regresion lineal (minimos cuadrados) ----------

/**
 * points: [{x, y}] con x numerico (p.ej. dias). Devuelve {slope, intercept, n, r2}.
 */
export function linearRegression(points) {
  const n = points.length
  if (n < 2) return null
  let sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0
  for (const p of points) {
    sx += p.x
    sy += p.y
    sxy += p.x * p.y
    sxx += p.x * p.x
    syy += p.y * p.y
  }
  const denom = n * sxx - sx * sx
  if (denom === 0) return null
  const slope = (n * sxy - sx * sy) / denom
  const intercept = (sy - slope * sx) / n
  const rDenom = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy))
  const r2 = rDenom === 0 ? 0 : ((n * sxy - sx * sy) / rDenom) ** 2
  return { slope, intercept, n, r2 }
}
