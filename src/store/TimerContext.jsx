import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Pause, Play, Plus, X } from 'lucide-react'

const TimerCtx = createContext(null)

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ac = new Ctx()
    const tones = [880, 1175]
    tones.forEach((freq, i) => {
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.frequency.value = freq
      osc.type = 'sine'
      const t0 = ac.currentTime + i * 0.22
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2)
      osc.connect(gain).connect(ac.destination)
      osc.start(t0)
      osc.stop(t0 + 0.22)
    })
    if (navigator.vibrate) navigator.vibrate([120, 60, 120])
    setTimeout(() => ac.close(), 800)
  } catch {
    /* audio no disponible */
  }
}

export function TimerProvider({ children }) {
  const [duration, setDuration] = useState(0)
  const [left, setLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [label, setLabel] = useState('')
  const endRef = useRef(0)
  const timerRef = useRef(null)

  const clear = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = null
  }

  const tick = useCallback(() => {
    const remaining = Math.max(0, Math.round((endRef.current - Date.now()) / 1000))
    setLeft(remaining)
    if (remaining <= 0) {
      setRunning(false)
      clear()
      beep()
      return
    }
    timerRef.current = setTimeout(tick, 250)
  }, [])

  const start = useCallback(
    (seconds, lbl = '') => {
      clear()
      const secs = Math.max(1, Math.round(seconds))
      setDuration(secs)
      setLeft(secs)
      setLabel(lbl)
      setRunning(true)
      endRef.current = Date.now() + secs * 1000
      timerRef.current = setTimeout(tick, 250)
    },
    [tick]
  )

  const pause = useCallback(() => {
    clear()
    setRunning(false)
  }, [])

  const resume = useCallback(() => {
    if (left <= 0) return
    endRef.current = Date.now() + left * 1000
    setRunning(true)
    timerRef.current = setTimeout(tick, 250)
  }, [left, tick])

  const addTime = useCallback(
    (secs) => {
      setDuration((d) => d + secs)
      setLeft((l) => {
        const nl = l + secs
        if (running) endRef.current = Date.now() + nl * 1000
        return nl
      })
    },
    [running]
  )

  const stop = useCallback(() => {
    clear()
    setRunning(false)
    setLeft(0)
    setDuration(0)
    setLabel('')
  }, [])

  useEffect(() => () => clear(), [])

  const active = duration > 0 && (running || left > 0)

  return (
    <TimerCtx.Provider value={{ start, pause, resume, stop, addTime, running, left, duration, active }}>
      {children}
      {active && (
        <TimerBar
          left={left}
          duration={duration}
          running={running}
          label={label}
          onToggle={running ? pause : resume}
          onAdd={() => addTime(30)}
          onStop={stop}
        />
      )}
    </TimerCtx.Provider>
  )
}

function mmss(s) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

function TimerBar({ left, duration, running, label, onToggle, onAdd, onStop }) {
  const pct = duration > 0 ? ((duration - left) / duration) * 100 : 0
  const done = left <= 0
  return (
    <div
      className="fixed inset-x-0 z-40 flex justify-center px-3"
      style={{ bottom: 'calc(72px + env(safe-area-inset-bottom))' }}
    >
      <div className="animate-pop w-full max-w-app overflow-hidden rounded-2xl border border-line bg-surface shadow-glow">
        <div className="h-1 w-full bg-line-soft">
          <div
            className="h-full transition-[width] duration-300 ease-linear"
            style={{
              width: `${Math.min(100, pct)}%`,
              backgroundImage: done
                ? 'linear-gradient(90deg, var(--grad-success-1), var(--grad-success-2))'
                : 'linear-gradient(90deg, var(--grad-1), var(--grad-2), var(--grad-3))',
            }}
          />
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <span
            className={`mono tabnums text-[19px] font-extrabold leading-none ${
              done ? 'text-success' : 'text-ink'
            }`}
          >
            {done ? '¡Listo!' : mmss(left)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-medium text-muted">{label || 'Descanso'}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onAdd}
              className="flex items-center gap-0.5 rounded-lg border border-line px-2 py-1.5 text-[10px] font-bold text-muted active:scale-95"
              aria-label="Sumar 30 segundos"
            >
              <Plus size={11} />
              30s
            </button>
            {!done && (
              <button
                onClick={onToggle}
                className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-card active:scale-95"
                style={{ backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2))' }}
                aria-label={running ? 'Pausar' : 'Reanudar'}
              >
                {running ? <Pause size={15} /> : <Play size={15} />}
              </button>
            )}
            <button
              onClick={onStop}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted active:scale-95"
              aria-label="Cerrar temporizador"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function useTimer() {
  const ctx = useContext(TimerCtx)
  if (!ctx) throw new Error('useTimer debe usarse dentro de <TimerProvider>')
  return ctx
}
