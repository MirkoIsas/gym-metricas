import { useMemo } from 'react'
import { useApp } from '../store/AppContext.jsx'
import { DAYS, DAY_BY_ID, WEEKDAY_MAP } from '../data/routine.js'

export function useRoutine() {
  const { state } = useApp()

  return useMemo(() => {
    if (state.routine) {
      const r = state.routine
      return {
        days: r.days,
        dayById: Object.fromEntries(r.days.map((d) => [d.id, d])),
        weekdayMap: r.weekdayMap,
        name: r.name,
        isCustom: true,
      }
    }
    return {
      days: DAYS,
      dayById: DAY_BY_ID,
      weekdayMap: WEEKDAY_MAP,
      name: 'Hipertrofia, Postura & Pádel',
      isCustom: false,
    }
  }, [state.routine])
}
