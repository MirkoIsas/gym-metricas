import { useMemo, useRef, useState } from 'react'
import {
  Download,
  FileSpreadsheet,
  FileText,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { useRoutine } from '../hooks/useRoutine.js'
import { processUploadedRoutine } from '../data/routine.js'
import { downloadBackup, readBackupFile } from '../lib/storage.js'
import { exportRoutineCSV, exportRoutineJSON, downloadRoutineTemplate } from '../lib/export.js'
import { Card, Field, SectionTitle, Segmented } from '../components/ui.jsx'

export default function SettingsView() {
  const { state, dispatch } = useApp()
  const { days, name: routineName, isCustom } = useRoutine()
  const fileRef = useRef(null)
  const routineRef = useRef(null)
  const [msg, setMsg] = useState(null)

  const flash = (text, tone = 'ok') => {
    setMsg({ text, tone })
    setTimeout(() => setMsg(null), 3500)
  }

  const onImport = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!confirm('Importar reemplazará todos los datos actuales. ¿Continuar?')) return
    try {
      const next = await readBackupFile(file)
      dispatch({ type: 'IMPORT_DATA', state: next })
      flash('Backup restaurado.')
    } catch (err) {
      console.error(err)
      flash('No se pudo leer el archivo.', 'err')
    }
  }

  const onImportRoutine = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const raw = JSON.parse(text)
      const routine = processUploadedRoutine(raw)
      if (!confirm(`Importar "${routine.name}" (${routine.days.length} días). Los ejercicios custom, orden y swaps actuales se resetean. ¿Continuar?`)) return
      dispatch({ type: 'SET_ROUTINE', routine })
      flash(`Rutina "${routine.name}" cargada.`)
    } catch (err) {
      console.error(err)
      flash('No se pudo leer la rutina. Verificá el formato JSON.', 'err')
    }
  }

  const counts = {
    sesiones: Object.keys(state.logs).length,
    mediciones: state.measurements.length,
  }

  const hasRemoved = useMemo(
    () => Object.values(state.removed).some((arr) => arr && arr.length),
    [state.removed]
  )

  const setSetting = (patch) => dispatch({ type: 'SET_SETTINGS', patch })

  return (
    <div className="mx-auto min-h-screen max-w-app px-3.5 pt-5">
      <header className="mb-4">
        <h1 className="text-[20px] font-bold leading-tight tracking-[-.02em]">Ajustes</h1>
      </header>

      {msg && (
        <div
          className={`mb-4 rounded-lg border px-3 py-2.5 text-[12px] ${
            msg.tone === 'err'
              ? 'border-line bg-surface text-ink'
              : 'border-accent bg-accent-soft text-accent'
          }`}
        >
          {msg.text}
        </div>
      )}

      <Card className="mb-4 flex items-start gap-2.5 p-3.5">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" />
        <p className="text-[11px] leading-snug text-muted">
          Todos tus datos viven solo en este dispositivo. Nada se sube a ningún servidor.
        </p>
      </Card>

      {/* Rutina */}
      <Card className="mb-4 p-3.5">
        <SectionTitle title="Rutina" />
        <p className="mb-2.5 text-[11px] text-muted">
          Activa: <b className="text-ink">{routineName}</b>
          {isCustom && ' (importada)'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => exportRoutineCSV(days, state.customExercises, state.removed)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <FileSpreadsheet size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Excel (CSV)</span>
          </button>
          <button
            onClick={() => exportRoutineJSON(days, state.customExercises, routineName, state.removed)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <FileText size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Exportar JSON</span>
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            onClick={() => routineRef.current?.click()}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <Upload size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Importar rutina</span>
          </button>
          <button
            onClick={downloadRoutineTemplate}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <Download size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Plantilla JSON</span>
          </button>
        </div>
        <input ref={routineRef} type="file" accept="application/json,.json" hidden onChange={onImportRoutine} />

        {hasRemoved && (
          <button
            onClick={() => {
              dispatch({ type: 'RESTORE_REMOVED_EXERCISES' })
              flash('Ejercicios eliminados restaurados.')
            }}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-2.5 text-[11px] font-semibold text-muted active:scale-[.99]"
          >
            <RotateCcw size={12} /> Restaurar ejercicios eliminados
          </button>
        )}

        {isCustom && (
          <button
            onClick={() => {
              if (confirm('Esto restaura la rutina original. Los ejercicios custom, orden y swaps se resetean. ¿Continuar?')) {
                dispatch({ type: 'RESET_ROUTINE' })
                flash('Rutina original restaurada.')
              }
            }}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-2.5 text-[11px] font-semibold text-muted active:scale-[.99]"
          >
            <RotateCcw size={12} /> Restaurar rutina original
          </button>
        )}
      </Card>

      {/* Backup / Restore */}
      <Card className="mb-4 p-3.5">
        <SectionTitle title="Backup & Restore" />
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => downloadBackup(state)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <Download size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Descargar JSON</span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-3.5 active:scale-[.98]"
          >
            <Upload size={17} className="text-accent" />
            <span className="text-[10.5px] font-semibold">Importar JSON</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        </div>
        <p className="mt-2 text-[10px] text-faint">
          {counts.sesiones} sesiones · {counts.mediciones} mediciones
        </p>
      </Card>

      {/* Timer */}
      <Card className="mb-4 p-3.5">
        <SectionTitle title="Descansos" />
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Grande (seg)">
            <RestInput
              value={state.settings.restBig}
              onChange={(v) => setSetting({ restBig: v })}
            />
          </Field>
          <Field label="Chico (seg)">
            <RestInput
              value={state.settings.restSmall}
              onChange={(v) => setSetting({ restSmall: v })}
            />
          </Field>
        </div>
      </Card>

      {/* Tema */}
      <Card className="mb-4 p-3.5">
        <SectionTitle title="Tema" />
        <Segmented
          options={[
            { value: 'auto', label: 'Auto', icon: <Monitor size={12} /> },
            { value: 'light', label: 'Claro', icon: <Sun size={12} /> },
            { value: 'dark', label: 'Oscuro', icon: <Moon size={12} /> },
          ]}
          value={state.settings.theme}
          onChange={(v) => setSetting({ theme: v })}
          size="sm"
        />
      </Card>

      {/* Reset */}
      <Card className="mb-4 p-3.5">
        <button
          onClick={() => {
            if (confirm('Esto borra TODOS los datos. ¿Seguro?')) {
              dispatch({ type: 'RESET_ALL' })
              flash('Datos borrados.')
            }
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-2.5 text-[11px] font-semibold text-muted active:scale-[.99]"
        >
          <Trash2 size={13} /> Borrar todos los datos
        </button>
      </Card>

      <p className="pb-5 text-center text-[10px] text-faint">
        Rutina · PWA local · v3.0
      </p>
    </div>
  )
}

const PRESETS = [60, 90, 120, 150, 180]

function RestInput({ value, onChange }) {
  return (
    <div>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(Math.max(0, parseInt(e.target.value || '0', 10) || 0))}
        className="mono h-9 w-full px-2 text-center text-[14.5px] tabnums"
      />
      <div className="mt-1.5 flex flex-wrap gap-1">
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold ${
              value === p ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
            }`}
          >
            {p}s
          </button>
        ))}
      </div>
    </div>
  )
}
