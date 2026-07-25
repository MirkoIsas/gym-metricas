// ============================================================
// Datos de la rutina (extraidos de rutina-v2.html).
// Cada ejercicio loggeable es una "entry" con id estable, grupo
// muscular (para la distribucion de volumen) y tamano grande/pequeno
// (para el timer de descanso por defecto).
// ============================================================

export const MUSCLES = {
  hombros: { label: 'Hombros', zone: 'superior' },
  espalda: { label: 'Espalda', zone: 'superior' },
  pecho: { label: 'Pecho', zone: 'superior' },
  biceps: { label: 'Bíceps', zone: 'superior' },
  triceps: { label: 'Tríceps', zone: 'superior' },
  antebrazo: { label: 'Antebrazo', zone: 'superior' },
  cuadriceps: { label: 'Cuádriceps', zone: 'inferior' },
  femoral: { label: 'Femoral', zone: 'inferior' },
  gluteo: { label: 'Glúteo', zone: 'inferior' },
  gemelos: { label: 'Gemelos', zone: 'inferior' },
  core: { label: 'Core', zone: 'centro' },
}

// Reglas de oro (panel colapsable original)
export const RULES = [
  {
    key: 'Intensidad',
    val: 'Primeras series, guardá 1–2 reps. La última de cada ejercicio, al fallo absoluto.',
  },
  {
    key: 'Postura',
    val: 'Controlá la bajada en los remos y deprimí los omóplatos hacia abajo y atrás para abrir la postura.',
  },
  {
    key: 'Descansos',
    val: '2–2.5 min en ejercicios grandes, 1.5 min en los chicos.',
  },
]

export const DAYS = [
  {
    id: 'd1',
    dow: 'Lun',
    weekday: 1,
    label: 'Lunes',
    short: 'Torso',
    num: 'Día 1',
    focus: 'Torso · V-Shape & pecho superior',
    type: 'lift',
    mobility: '5 min — rotaciones de hombro con banda (2×10).',
    stretch:
      '5 min — estiramiento de pecho en pared (30s) + colgarse de la barra de dominadas (2×30s).',
    exercises: [
      {
        kind: 'single',
        id: 'd1e1',
        name: 'Vuelos laterales en polea (altura cadera)',
        muscle: 'hombros',
        series: 4,
        reps: '12–15',
        size: 'small',
        tag: 'Estímulo hombro · 1',
        cue: 'Controlá bien la bajada.',
      },
      {
        kind: 'single',
        id: 'd1e2',
        name: 'Dorsalera (lat pulldown) neutro o prono abierto',
        muscle: 'espalda',
        series: 4,
        reps: '10–12',
        size: 'big',
        key: true,
        cue: 'Estirá al máximo arriba.',
      },
      {
        kind: 'single',
        id: 'd1e3',
        name: 'Press inclinado en máquina Smith',
        muscle: 'pecho',
        series: 3,
        reps: '8–10',
        size: 'big',
        key: true,
      },
      {
        kind: 'single',
        id: 'd1e4',
        name: 'Pullover en polea alta con barra',
        muscle: 'espalda',
        series: 4,
        reps: '12',
        size: 'small',
        cue: 'Sentí la apertura en las axilas.',
      },
      {
        kind: 'single',
        id: 'd1e5',
        name: 'Pec deck',
        muscle: 'pecho',
        series: 3,
        reps: '12',
        size: 'small',
      },
    ],
  },
  {
    id: 'd2',
    dow: 'Mar',
    weekday: 2,
    label: 'Martes',
    short: 'Posterior',
    num: 'Día 2',
    focus: 'Cadena posterior · gemelos & core',
    type: 'lift',
    mobility: '5 min — rotaciones de cadera (2×10) + bisagra de cadera libre (2×12).',
    stretch:
      '5 min — isquiotibiales sentado tocando puntas (45s) + flexores de cadera, zancada del caballero (30s × lado).',
    exercises: [
      {
        kind: 'single',
        id: 'd2e1',
        name: 'Peso muerto rumano con mancuernas',
        muscle: 'femoral',
        series: 4,
        reps: '10',
        size: 'big',
        key: true,
        cue: 'Cadera bien atrás, espalda recta.',
      },
      {
        kind: 'single',
        id: 'd2e2',
        name: 'Camilla de femorales (tumbado)',
        muscle: 'femoral',
        series: 3,
        reps: '12',
        size: 'small',
      },
      {
        kind: 'single',
        id: 'd2e3',
        name: 'Hiperextensiones en banco romano',
        muscle: 'gluteo',
        series: 3,
        reps: '12–15',
        size: 'small',
        cue: 'Foco en glúteos y lumbares.',
      },
      {
        kind: 'single',
        id: 'd2e4',
        name: 'Gemelos sentado en máquina',
        muscle: 'gemelos',
        series: 4,
        reps: '12–15',
        size: 'small',
        cue: 'Pausa de 1s abajo, estirando el talón.',
      },
      {
        kind: 'single',
        id: 'd2e5',
        name: 'Plancha abdominal (plank)',
        muscle: 'core',
        series: 3,
        reps: '45–60s',
        size: 'small',
        metric: 'time',
        cue: 'Apretando abdomen y glúteos.',
      },
      {
        kind: 'single',
        id: 'd2e6',
        name: 'Pallof press en polea regulable',
        muscle: 'core',
        series: 3,
        reps: '12/lado',
        size: 'small',
      },
    ],
  },
  {
    id: 'd3',
    dow: 'Mié',
    weekday: 3,
    label: 'Miércoles',
    short: 'Brazos',
    num: 'Día 3',
    focus: 'Densidad · brazos & antebrazos',
    type: 'lift',
    mobility: '5 min — misma movilidad de hombro y torso del lunes.',
    stretch: '5 min — antebrazos y bíceps contra la pared + estiramiento de espalda alta.',
    exercises: [
      {
        kind: 'single',
        id: 'd3e1',
        name: 'Vuelos laterales en polea (altura cadera)',
        muscle: 'hombros',
        series: 4,
        reps: '12–15',
        size: 'small',
        tag: 'Estímulo hombro · 2',
        cue: 'Movimiento controlado.',
      },
      {
        kind: 'single',
        id: 'd3e2',
        name: 'Máquina de remo (agarre neutro)',
        muscle: 'espalda',
        series: 4,
        reps: '10',
        size: 'big',
        key: true,
        cue: 'Juntá los omóplatos atrás con fuerza.',
      },
      {
        kind: 'single',
        id: 'd3e3',
        name: 'Peck deck (mariposa)',
        muscle: 'pecho',
        series: 3,
        reps: '10–12',
        size: 'small',
        cue: 'Frená un segundo atrás, en el máximo estiramiento.',
      },
      {
        kind: 'single',
        id: 'd3e4',
        name: 'Posteriores en peck deck',
        muscle: 'hombros',
        series: 4,
        reps: '15',
        size: 'small',
        cue: 'Soga a la frente, abriendo las manos.',
      },
      {
        kind: 'superset',
        id: 'd3e5',
        label: 'Superserie de brazos',
        rounds: 3,
        size: 'small',
        note: 'Uno tras otro, descansás 2 min y repetís hasta completar las 3 vueltas.',
        moves: [
          {
            id: 'd3e5a',
            name: 'Curl de bíceps inclinado con mancuernas',
            muscle: 'biceps',
            reps: '12',
          },
          { id: 'd3e5b', name: 'Press francés en polea', muscle: 'triceps', reps: '12' },
        ],
      },
      {
        kind: 'single',
        id: 'd3e6',
        name: 'Curl martillo con mancuernas',
        muscle: 'biceps',
        series: 3,
        reps: '12',
        size: 'small',
        cue: 'Grosor de brazo.',
      },
      {
        kind: 'single',
        id: 'd3e7',
        name: 'Curl de antebrazo supinado en polea baja',
        muscle: 'antebrazo',
        series: 3,
        reps: '15',
        size: 'small',
      },
    ],
  },
  {
    id: 'd4',
    dow: 'Jue',
    weekday: 4,
    label: 'Jueves',
    short: 'Pádel',
    num: 'Día 4',
    focus: 'Descanso total de fierros',
    type: 'rest',
    restTitle: 'Descanso total de fierros',
    restText: 'Sin trabajo de fuerza. Recuperación activa.',
    restPill: 'Tu día de pádel',
    exercises: [],
  },
  {
    id: 'd5',
    dow: 'Vie',
    weekday: 5,
    label: 'Viernes',
    short: 'Piernas',
    num: 'Día 5',
    focus: 'Cuádriceps · hombro posterior & core',
    type: 'lift',
    mobility:
      '5 min — rotaciones de cadera sentado (2×10 × lado) + sostén en sentadilla profunda abajo, agarrado de una columna (1 min).',
    stretch:
      '5 min — cuádriceps parado (30s × lado) + pose de la paloma para glúteos e ingle (45s × lado). Clave para soltar las piernas de cara al finde.',
    cardio: {
      tag: 'Cardio obligatorio · único de la semana',
      title: 'Caminata en cinta inclinada — no corras',
      meta: ['20 min', 'Inclinación 2–5%', '4.5–5.5 km/h'],
    },
    exercises: [
      {
        kind: 'single',
        id: 'd5e1',
        name: 'Vuelos laterales en polea (altura cadera)',
        muscle: 'hombros',
        series: 4,
        reps: '12–15',
        size: 'small',
        tag: 'Estímulo hombro · 3',
        cue: 'Acá dalo todo: al fallo total.',
      },
      {
        kind: 'single',
        id: 'd5e2',
        name: 'Prensa de piernas',
        muscle: 'cuadriceps',
        series: 4,
        reps: '10–12',
        size: 'big',
        key: true,
        cue: 'Bajá profundo y controlado para ganar movilidad.',
      },
      {
        kind: 'single',
        id: 'd5e3',
        name: 'Posteriores en peck deck',
        muscle: 'hombros',
        series: 4,
        reps: '12–15',
        size: 'small',
      },
      {
        kind: 'single',
        id: 'd5e4',
        name: 'Sillón de cuádriceps (extensiones)',
        muscle: 'cuadriceps',
        series: 3,
        reps: '12–15',
        size: 'small',
        cue: 'Al fallo metabólico, que queme.',
      },
      {
        kind: 'single',
        id: 'd5e5',
        name: 'Gemelos en prensa o hack',
        muscle: 'gemelos',
        series: 4,
        reps: '12–15',
        size: 'small',
      },
      {
        kind: 'single',
        id: 'd5e6',
        name: 'Rueda abdominal o plancha',
        muscle: 'core',
        series: 3,
        reps: '10',
        size: 'small',
      },
    ],
  },
]

export const DAY_BY_ID = Object.fromEntries(DAYS.map((d) => [d.id, d]))

// Mapa weekday (getDay) -> dia de rutina. Fin de semana -> Lunes.
export const WEEKDAY_MAP = { 1: 'd1', 2: 'd2', 3: 'd3', 4: 'd4', 5: 'd5' }

/** Procesa una rutina subida por el usuario y genera IDs estables. */
export function processUploadedRoutine(raw) {
  if (!raw || !Array.isArray(raw.days) || raw.days.length === 0) {
    throw new Error('Formato inválido: necesita un array "days" con al menos un día.')
  }
  const DOWS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const days = raw.days.map((d, di) => {
    const dayId = `r_d${di + 1}`
    const dow = d.dow || DOWS[di % 7] || `D${di + 1}`
    if (d.type === 'rest') {
      return {
        id: dayId, dow, weekday: d.weekday ?? ((di % 7) + 1),
        label: d.label || dow, short: d.short || 'Rest',
        num: `Día ${di + 1}`, focus: d.focus || d.restTitle || 'Descanso',
        type: 'rest',
        restTitle: d.restTitle || 'Día de descanso',
        restText: d.restText || 'Sin entrenamiento.',
        restPill: d.restPill || 'Descanso',
        exercises: [],
      }
    }
    const exercises = (d.exercises || []).map((ex, ei) => ({
      kind: ex.kind || 'single',
      id: `${dayId}e${ei + 1}`,
      name: ex.name || `Ejercicio ${ei + 1}`,
      muscle: ex.muscle || 'core',
      series: ex.series || 3,
      reps: String(ex.reps || '12'),
      size: ex.size || 'small',
      key: ex.key || false,
      cue: ex.cue || null,
      tag: ex.tag || null,
    }))
    return {
      id: dayId, dow, weekday: d.weekday ?? ((di % 7) + 1),
      label: d.label || dow, short: d.short || d.focus?.split('·')[0]?.trim() || `D${di + 1}`,
      num: `Día ${di + 1}`, focus: d.focus || d.label || `Día ${di + 1}`,
      type: 'lift',
      mobility: d.mobility || null, stretch: d.stretch || null,
      cardio: d.cardio || null, exercises,
    }
  })
  const weekdayMap = {}
  days.forEach((d) => { weekdayMap[d.weekday] = d.id })
  return { name: raw.name || 'Rutina importada', description: raw.description || '', days, weekdayMap }
}

// Aplana todas las entries loggeables de un dia (resuelve supersets).
export function entriesOfDay(day) {
  const out = []
  for (const ex of day.exercises) {
    if (ex.kind === 'superset') {
      for (const m of ex.moves) {
        out.push({
          id: m.id,
          name: m.name,
          muscle: m.muscle,
          series: ex.rounds,
          reps: m.reps,
          size: ex.size,
        })
      }
    } else {
      out.push(ex)
    }
  }
  return out
}

// Todas las entries de toda la rutina (para selects de analitica).
export function allEntries(days = DAYS) {
  const out = []
  for (const d of days) {
    if (d.type === 'rest') continue
    for (const e of entriesOfDay(d)) out.push({ ...e, dayId: d.id })
  }
  return out
}

// Bloques de un dia (ejercicios fijos + custom) aplicando el orden guardado.
// `custom` = array de ejercicios personalizados de ese dia; `order` = lista de ids;
// `removed` = ids de ejercicios fijos ocultados por el usuario.
export function dayBlocks(day, custom = [], order = null, removed = []) {
  const customBlocks = custom.map((c) => ({ kind: 'single', custom: true, ...c }))
  let all = [...day.exercises, ...customBlocks]
  if (removed && removed.length) {
    const hidden = new Set(removed)
    all = all.filter((b) => !hidden.has(b.id))
  }
  if (!order || !order.length) return all
  const byId = new Map(all.map((b) => [b.id, b]))
  const ordered = []
  for (const id of order) {
    if (byId.has(id)) {
      ordered.push(byId.get(id))
      byId.delete(id)
    }
  }
  // Los bloques nuevos (aun no ordenados) van al final, en su orden natural.
  for (const b of all) if (byId.has(b.id)) ordered.push(b)
  return ordered
}

// Colores disponibles para bloques de entrenamiento definidos por el usuario.
export const BLOCK_TONES = ['brand', 'cool', 'warm', 'success']

// Agrupa los bloques (ejercicios) de un dia por "bloque de entrenamiento"
// definido por el usuario (p.ej. separar abdominales de antebrazo). Los
// ejercicios sin bloque asignado quedan en el grupo "General" (block: null),
// que se muestra primero para no alterar el orden por defecto.
export function groupBlocks(items, blockDefs = [], blockOfMap = {}) {
  const byId = new Map(blockDefs.map((b) => [b.id, { block: b, items: [] }]))
  const general = { block: null, items: [] }
  for (const it of items) {
    const bId = blockOfMap[it.id]
    const target = bId ? byId.get(bId) : null
    ;(target || general).items.push(it)
  }
  return [general, ...blockDefs.map((b) => byId.get(b.id))].filter((g) => g.block || g.items.length)
}
