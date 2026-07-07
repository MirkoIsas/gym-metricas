import { MUSCLES, dayBlocks } from '../data/routine.js'

function download(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportRoutineCSV(days, customExercises = {}, removed = {}) {
  const rows = [['Día', 'Ejercicio', 'Músculo', 'Series', 'Reps', 'Tipo'].join(',')]
  for (const d of days) {
    if (d.type === 'rest') {
      rows.push([`"${d.label} - Descanso"`, '', '', '', '', ''].join(','))
      continue
    }
    const custom = customExercises[d.id] || []
    const blocks = dayBlocks(d, custom, null, removed[d.id])
    for (const ex of blocks) {
      if (ex.kind === 'superset') {
        for (const m of ex.moves) {
          const muscle = MUSCLES[m.muscle]?.label || m.muscle
          rows.push([`"${d.label} - ${d.short}"`, `"${m.name}"`, `"${muscle}"`, ex.rounds, `"${m.reps}"`, 'Superserie'].join(','))
        }
      } else {
        const muscle = MUSCLES[ex.muscle]?.label || ex.muscle
        const tipo = ex.custom ? 'Agregado' : ex.size === 'big' ? 'Grande' : 'Chico'
        rows.push([`"${d.label} - ${d.short}"`, `"${ex.name}"`, `"${muscle}"`, ex.series, `"${ex.reps}"`, tipo].join(','))
      }
    }
  }
  const csv = '﻿' + rows.join('\n')
  download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'rutina.csv')
}

export function exportRoutineJSON(days, customExercises = {}, routineName = 'Mi rutina', removed = {}) {
  const out = {
    name: routineName,
    days: days.map((d) => {
      if (d.type === 'rest') {
        return { dow: d.dow, label: d.label, short: d.short, type: 'rest', restTitle: d.restTitle, restText: d.restText, restPill: d.restPill }
      }
      const custom = customExercises[d.id] || []
      const blocks = dayBlocks(d, custom, null, removed[d.id])
      const exercises = blocks
        .filter((b) => b.kind !== 'superset')
        .map((ex) => ({ name: ex.name, muscle: ex.muscle, series: ex.series, reps: ex.reps, size: ex.size, key: ex.key || false }))
      return {
        dow: d.dow, label: d.label, short: d.short,
        focus: d.focus, type: 'lift',
        mobility: d.mobility || undefined,
        stretch: d.stretch || undefined,
        cardio: d.cardio || undefined,
        exercises,
      }
    }),
  }
  download(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), 'rutina.json')
}

export function downloadRoutineTemplate() {
  const template = {
    name: 'Mi rutina personalizada',
    days: [
      {
        dow: 'Lun', label: 'Lunes', short: 'Torso',
        focus: 'Torso · Pecho y espalda', type: 'lift',
        exercises: [
          { name: 'Press banca plano', muscle: 'pecho', series: 4, reps: '8-10', size: 'big', key: true },
          { name: 'Remo con barra', muscle: 'espalda', series: 4, reps: '10', size: 'big', key: true },
          { name: 'Aperturas con mancuernas', muscle: 'pecho', series: 3, reps: '12', size: 'small' },
        ],
      },
      {
        dow: 'Mar', label: 'Martes', short: 'Piernas',
        focus: 'Piernas · Cuádriceps y femorales', type: 'lift',
        exercises: [
          { name: 'Sentadilla', muscle: 'cuadriceps', series: 4, reps: '8-10', size: 'big', key: true },
          { name: 'Curl femoral', muscle: 'femoral', series: 3, reps: '12', size: 'small' },
        ],
      },
      {
        dow: 'Mié', label: 'Miércoles', short: 'Descanso',
        type: 'rest', restTitle: 'Día de descanso', restText: 'Recuperación activa.', restPill: 'Rest',
      },
    ],
  }
  download(new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' }), 'rutina-plantilla.json')
}
