import { useRef, useState } from 'react'
import { Download, Monitor, Moon, ShieldCheck, Sun, Timer, Trash2, Upload } from 'lucide-react'
import { useApp } from '../store/AppContext.jsx'
import { downloadBackup, readBackupFile } from '../lib/storage.js'
import { Card, Field, SectionTitle, Segmented } from '../components/ui.jsx'

export default function SettingsView() {
  const { state, dispatch } = useApp()
  const fileRef = useRef(null)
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
      flash('Backup restaurado correctamente.')
    } catch (err) {
      console.error(err)
      flash('No se pudo leer el archivo. ¿Es un backup válido?', 'err')
    }
  }

  const counts = {
    sesiones: Object.keys(state.logs).length,
    mediciones: state.measurements.length,
  }

  const setSetting = (patch) => dispatch({ type: 'SET_SETTINGS', patch })

  return (
    <div className="mx-auto min-h-screen max-w-app px-4 pt-6">
      <header className="mb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[.16em] text-accent">
          Ajustes & gestión
        </p>
        <h1 className="text-[26px] font-bold leading-tight tracking-[-.02em]">Tu control.</h1>
      </header>

      {msg && (
        <div
          className={`mb-4 rounded-xl border px-3 py-2.5 text-[13px] ${
            msg.tone === 'err'
              ? 'border-line bg-surface text-ink'
              : 'border-accent bg-accent-soft text-accent'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Privacidad */}
      <Card className="mb-4 flex items-start gap-3 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-accent" />
        <div>
          <p className="text-[13.5px] font-semibold">Privacidad local</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
            Todos tus datos viven solo en este dispositivo (localStorage). Nada se sube a ningún
            servidor. Hacé backups seguido.
          </p>
        </div>
      </Card>

      {/* Backup / Restore */}
      <Card className="mb-4 p-4">
        <SectionTitle eyebrow="Datos" title="Backup & Restore" />
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => downloadBackup(state)}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-4 active:scale-[.98]"
          >
            <Download size={20} className="text-accent" />
            <span className="text-[12.5px] font-semibold">Descargar JSON</span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-4 active:scale-[.98]"
          >
            <Upload size={20} className="text-accent" />
            <span className="text-[12.5px] font-semibold">Importar JSON</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        </div>
        <p className="mt-3 text-[11.5px] text-faint">
          {counts.sesiones} sesiones · {counts.mediciones} mediciones guardadas.
        </p>
      </Card>

      {/* Timer */}
      <Card className="mb-4 p-4">
        <SectionTitle eyebrow="Temporizador" title="Descansos por defecto" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ejercicio grande (seg)" hint="2–2.5 min recomendado">
            <RestInput
              value={state.settings.restBig}
              onChange={(v) => setSetting({ restBig: v })}
            />
          </Field>
          <Field label="Ejercicio chico (seg)" hint="~1.5 min recomendado">
            <RestInput
              value={state.settings.restSmall}
              onChange={(v) => setSetting({ restSmall: v })}
            />
          </Field>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted">
          <Timer size={13} /> Se usa al tocar “Descanso” en cada ejercicio.
        </div>
      </Card>

      {/* Tema */}
      <Card className="mb-4 p-4">
        <SectionTitle eyebrow="Apariencia" title="Tema" />
        <Segmented
          options={[
            { value: 'auto', label: 'Auto', icon: <Monitor size={14} /> },
            { value: 'light', label: 'Claro', icon: <Sun size={14} /> },
            { value: 'dark', label: 'Oscuro', icon: <Moon size={14} /> },
          ]}
          value={state.settings.theme}
          onChange={(v) => setSetting({ theme: v })}
          size="sm"
        />
      </Card>

      {/* Reset */}
      <Card className="mb-5 p-4">
        <SectionTitle eyebrow="Zona sensible" title="Borrar todo" />
        <button
          onClick={() => {
            if (confirm('Esto borra TODOS los datos de este dispositivo. ¿Seguro? (Hacé un backup antes)')) {
              dispatch({ type: 'RESET_ALL' })
              flash('Datos borrados.')
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-3 text-[13.5px] font-semibold text-muted active:scale-[.99]"
        >
          <Trash2 size={16} /> Borrar todos los datos
        </button>
      </Card>

      <p className="pb-4 text-center text-[11px] text-faint">
        Rutina · PWA local · v2.0 — instalable y offline.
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
        className="mono h-10 w-full px-3 text-center text-[16px] tabnums"
      />
      <div className="mt-1.5 flex flex-wrap gap-1">
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`rounded-md border px-1.5 py-1 text-[10.5px] font-semibold ${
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
