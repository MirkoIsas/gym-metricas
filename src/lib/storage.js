// ============================================================
// Persistencia local + Backup/Restore por archivo JSON.
// Toda la informacion vive en localStorage (privacidad local).
// ============================================================

export const STORAGE_KEY = 'gym-metricas:v2'
export const SCHEMA_VERSION = 3

export const defaultState = () => ({
  version: SCHEMA_VERSION,
  logs: {}, // { 'YYYY-MM-DD': { dayId, status, notes, sets: { entryId: [{weight,reps,rpe}] } } }
  measurements: [], // [{ id, date, weight, bodyFat, neck, shoulders, chest, waist, hips, biceps, quads, calves, forearm }]
  goals: { targetWeight: '', height: '' },
  swaps: {}, // { entryId: { name } }  (el grupo muscular se conserva)
  customExercises: {}, // { dayId: [{ id, name, muscle, series, reps, size, custom:true }] }
  order: {}, // { dayId: [blockId, ...] }  orden personalizado de ejercicios
  removed: {}, // { dayId: [blockId, ...] }  ejercicios fijos ocultados por el usuario
  blocks: {}, // { dayId: [{ id, name, tone }] }  bloques de entrenamiento creados por el usuario
  blockOf: {}, // { dayId: { exerciseId: blockId } }  a qué bloque pertenece cada ejercicio
  routine: null, // null = rutina default, o { name, days, weekdayMap }
  settings: { restBig: 150, restSmall: 90, theme: 'auto' },
})

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return migrate(parsed)
  } catch (e) {
    console.warn('No se pudo leer el estado guardado, se usa el inicial.', e)
    return defaultState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (e) {
    console.error('No se pudo guardar (¿almacenamiento lleno?).', e)
    return false
  }
}

// Fusiona con el estado por defecto para tolerar versiones viejas.
export function migrate(data) {
  const base = defaultState()
  if (!data || typeof data !== 'object') return base
  return {
    version: SCHEMA_VERSION,
    logs: data.logs && typeof data.logs === 'object' ? data.logs : base.logs,
    measurements: Array.isArray(data.measurements) ? data.measurements : base.measurements,
    goals: { ...base.goals, ...(data.goals || {}) },
    swaps: data.swaps && typeof data.swaps === 'object' ? data.swaps : base.swaps,
    customExercises:
      data.customExercises && typeof data.customExercises === 'object'
        ? data.customExercises
        : base.customExercises,
    order: data.order && typeof data.order === 'object' ? data.order : base.order,
    removed: data.removed && typeof data.removed === 'object' ? data.removed : base.removed,
    blocks: data.blocks && typeof data.blocks === 'object' ? data.blocks : base.blocks,
    blockOf: data.blockOf && typeof data.blockOf === 'object' ? data.blockOf : base.blockOf,
    routine: data.routine || null,
    settings: { ...base.settings, ...(data.settings || {}) },
  }
}

// ---------- Backup ----------

export function buildBackup(state) {
  return {
    app: 'gym-metricas',
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      logs: state.logs,
      measurements: state.measurements,
      goals: state.goals,
      swaps: state.swaps,
      customExercises: state.customExercises,
      order: state.order,
      removed: state.removed,
      blocks: state.blocks,
      blockOf: state.blockOf,
      routine: state.routine,
      settings: state.settings,
    },
  }
}

export function downloadBackup(state) {
  const payload = buildBackup(state)
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `rutina-backup-${stamp}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Lee un File y devuelve un estado migrado válido. Lanza si es inválido. */
export async function readBackupFile(file) {
  const text = await file.text()
  const parsed = JSON.parse(text)
  // Acepta tanto el envoltorio {app,data} como un estado plano.
  const data = parsed && parsed.data ? parsed.data : parsed
  const migrated = migrate(data)
  if (!migrated.logs && !migrated.measurements) {
    throw new Error('El archivo no tiene datos reconocibles.')
  }
  return migrated
}
