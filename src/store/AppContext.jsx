import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { loadState, saveState, defaultState } from '../lib/storage.js'
import { isSetDone } from '../lib/calc.js'

const AppContext = createContext(null)

const emptySet = () => ({ weight: '', reps: '', rpe: '' })

function ensureSession(logs, date, dayId) {
  const existing = logs[date]
  if (existing) return { ...existing, dayId: existing.dayId || dayId }
  return { dayId, status: 'Entreno', notes: '', sets: {} }
}

function uid() {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SET': {
      const { date, dayId, entryId, index, field, value } = action
      const session = ensureSession(state.logs, date, dayId)
      const sets = { ...session.sets }
      const arr = (sets[entryId] || []).map((s) => ({ ...s }))
      while (arr.length <= index) arr.push(emptySet())
      arr[index] = { ...arr[index], [field]: value }
      sets[entryId] = arr
      return { ...state, logs: { ...state.logs, [date]: { ...session, sets } } }
    }
    case 'ADD_SET_ROW': {
      const { date, dayId, entryId } = action
      const session = ensureSession(state.logs, date, dayId)
      const sets = { ...session.sets }
      const arr = (sets[entryId] || []).map((s) => ({ ...s }))
      arr.push(emptySet())
      sets[entryId] = arr
      return { ...state, logs: { ...state.logs, [date]: { ...session, sets } } }
    }
    case 'REMOVE_SET_ROW': {
      const { date, dayId, entryId, index } = action
      const session = ensureSession(state.logs, date, dayId)
      const sets = { ...session.sets }
      const arr = (sets[entryId] || []).filter((_, i) => i !== index)
      sets[entryId] = arr
      return { ...state, logs: { ...state.logs, [date]: { ...session, sets } } }
    }
    case 'SET_STATUS': {
      const { date, dayId, status } = action
      const session = ensureSession(state.logs, date, dayId)
      return { ...state, logs: { ...state.logs, [date]: { ...session, status } } }
    }
    case 'SET_NOTES': {
      const { date, dayId, notes } = action
      const session = ensureSession(state.logs, date, dayId)
      return { ...state, logs: { ...state.logs, [date]: { ...session, notes } } }
    }
    case 'APPLY_AUTOFILL': {
      const { date, dayId, sets: incoming } = action
      const session = ensureSession(state.logs, date, dayId)
      const sets = { ...session.sets }
      for (const [entryId, arr] of Object.entries(incoming)) {
        const cur = sets[entryId] || []
        const hasData = cur.some(isSetDone)
        if (!hasData) sets[entryId] = arr.map((s) => ({ ...s }))
      }
      return { ...state, logs: { ...state.logs, [date]: { ...session, sets } } }
    }
    case 'CLEAR_SESSION': {
      const { date } = action
      const logs = { ...state.logs }
      delete logs[date]
      return { ...state, logs }
    }
    case 'ADD_MEASUREMENT': {
      const m = { id: uid(), ...action.measurement }
      const measurements = [...state.measurements.filter((x) => x.date !== m.date), m]
      return { ...state, measurements }
    }
    case 'UPDATE_MEASUREMENT': {
      const measurements = state.measurements.map((m) =>
        m.id === action.id ? { ...m, ...action.patch } : m
      )
      return { ...state, measurements }
    }
    case 'DELETE_MEASUREMENT': {
      return { ...state, measurements: state.measurements.filter((m) => m.id !== action.id) }
    }
    case 'SET_GOAL': {
      return { ...state, goals: { ...state.goals, ...action.patch } }
    }
    case 'SET_SWAP': {
      return { ...state, swaps: { ...state.swaps, [action.entryId]: { name: action.name } } }
    }
    case 'RESET_SWAP': {
      const swaps = { ...state.swaps }
      delete swaps[action.entryId]
      return { ...state, swaps }
    }
    case 'SET_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.patch } }
    }
    case 'ADD_CUSTOM_EXERCISE': {
      const { dayId, exercise, blockId } = action
      const id = `cu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
      const ex = { id, custom: true, kind: 'single', ...exercise }
      const list = [...(state.customExercises[dayId] || []), ex]
      const order = state.order[dayId] ? [...state.order[dayId], id] : state.order[dayId]
      const blockOf = blockId
        ? { ...state.blockOf, [dayId]: { ...(state.blockOf[dayId] || {}), [id]: blockId } }
        : state.blockOf
      return {
        ...state,
        customExercises: { ...state.customExercises, [dayId]: list },
        order: order ? { ...state.order, [dayId]: order } : state.order,
        blockOf,
      }
    }
    case 'DELETE_EXERCISE': {
      const { dayId, id, isCustom } = action
      const order = state.order[dayId]
        ? { ...state.order, [dayId]: state.order[dayId].filter((x) => x !== id) }
        : state.order
      const assign = { ...(state.blockOf[dayId] || {}) }
      delete assign[id]
      const blockOf = { ...state.blockOf, [dayId]: assign }
      if (isCustom) {
        const list = (state.customExercises[dayId] || []).filter((e) => e.id !== id)
        return { ...state, customExercises: { ...state.customExercises, [dayId]: list }, order, blockOf }
      }
      const already = state.removed[dayId] || []
      if (already.includes(id)) return state
      return { ...state, removed: { ...state.removed, [dayId]: [...already, id] }, order, blockOf }
    }
    case 'RESTORE_REMOVED_EXERCISES': {
      return { ...state, removed: {} }
    }
    case 'SET_ORDER': {
      return { ...state, order: { ...state.order, [action.dayId]: action.ids } }
    }
    case 'ADD_BLOCK': {
      const { dayId, block } = action
      const id = `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
      const list = [...(state.blocks[dayId] || []), { id, ...block }]
      return { ...state, blocks: { ...state.blocks, [dayId]: list } }
    }
    case 'RENAME_BLOCK': {
      const { dayId, id, patch } = action
      const list = (state.blocks[dayId] || []).map((b) => (b.id === id ? { ...b, ...patch } : b))
      return { ...state, blocks: { ...state.blocks, [dayId]: list } }
    }
    case 'DELETE_BLOCK': {
      const { dayId, id } = action
      const list = (state.blocks[dayId] || []).filter((b) => b.id !== id)
      const assign = { ...(state.blockOf[dayId] || {}) }
      for (const k of Object.keys(assign)) if (assign[k] === id) delete assign[k]
      return {
        ...state,
        blocks: { ...state.blocks, [dayId]: list },
        blockOf: { ...state.blockOf, [dayId]: assign },
      }
    }
    case 'SET_BLOCK_OF': {
      const { dayId, entryId, blockId } = action
      const assign = { ...(state.blockOf[dayId] || {}) }
      if (blockId) assign[entryId] = blockId
      else delete assign[entryId]
      return { ...state, blockOf: { ...state.blockOf, [dayId]: assign } }
    }
    case 'SET_ROUTINE': {
      return {
        ...state,
        routine: action.routine,
        customExercises: {},
        order: {},
        removed: {},
        swaps: {},
        blocks: {},
        blockOf: {},
      }
    }
    case 'RESET_ROUTINE': {
      return {
        ...state,
        routine: null,
        customExercises: {},
        order: {},
        removed: {},
        swaps: {},
        blocks: {},
        blockOf: {},
      }
    }
    case 'IMPORT_DATA': {
      return { ...action.state }
    }
    case 'RESET_ALL': {
      return defaultState()
    }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState)

  // Persistencia
  useEffect(() => {
    saveState(state)
  }, [state])

  // Tema (auto sigue el SO; manual fuerza data-theme)
  useEffect(() => {
    const el = document.documentElement
    const t = state.settings.theme
    if (t === 'auto') el.removeAttribute('data-theme')
    else el.setAttribute('data-theme', t)
  }, [state.settings.theme])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de <AppProvider>')
  return ctx
}
