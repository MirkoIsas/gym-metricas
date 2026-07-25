const GRADIENTS = {
  brand: 'linear-gradient(135deg, var(--grad-1), var(--grad-2) 62%, var(--grad-3))',
  cool: 'linear-gradient(135deg, var(--grad-cool-1), var(--grad-cool-2))',
  warm: 'linear-gradient(135deg, var(--grad-warm-1), var(--grad-warm-2))',
  success: 'linear-gradient(135deg, var(--grad-success-1), var(--grad-success-2))',
}

export function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-[20px] border border-line bg-surface shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

/** Cabecera decorativa con gradiente — reemplaza fotos/ilustraciones estáticas. */
export function Hero({ eyebrow, title, subtitle, icon: Icon, tone = 'brand', className = '', children }) {
  return (
    <div
      className={`relative mb-4 overflow-hidden rounded-[24px] p-5 text-white shadow-glow ${className}`}
      style={{ backgroundImage: GRADIENTS[tone] || GRADIENTS.brand }}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full opacity-30 blur-2xl"
        style={{ background: 'radial-gradient(circle, white, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full opacity-20 blur-2xl"
        style={{ background: 'radial-gradient(circle, white, transparent 70%)' }}
      />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && (
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] on-ink-soft">
                {eyebrow}
              </p>
            )}
            <h1 className="text-[22px] font-extrabold leading-tight tracking-[-.02em]">{title}</h1>
            {subtitle && <p className="mt-1 text-[12px] leading-snug on-ink-soft">{subtitle}</p>}
          </div>
          {Icon && (
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Icon size={22} strokeWidth={2.1} />
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

export function IconBadge({ icon: Icon, tone = 'brand', size = 34 }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-xl text-white"
      style={{ width: size, height: size, backgroundImage: GRADIENTS[tone] || GRADIENTS.brand }}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={2.2} />
    </div>
  )
}

export function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-2">
      <div>
        {eyebrow && (
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[.12em] text-accent">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[15.5px] font-bold leading-tight tracking-[-.01em]">{title}</h2>
        {description && <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-surface-2 px-5 py-8 text-center">
      {Icon && (
        <div
          className="mx-auto mb-2.5 grid h-10 w-10 place-items-center rounded-full text-white"
          style={{ backgroundImage: GRADIENTS.brand }}
        >
          <Icon size={18} />
        </div>
      )}
      <p className="text-[13.5px] font-bold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-[32ch] text-[12px] text-muted">{text}</p>}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[9.5px] font-bold uppercase tracking-[.1em] text-faint">
        {label}
      </span>
      {children}
      {hint && <span className="mt-0.5 block text-[10px] text-muted">{hint}</span>}
    </label>
  )
}

export function Segmented({ options, value, onChange, size = 'md' }) {
  const pad = size === 'sm' ? 'py-1.5 text-[10.5px]' : 'py-2 text-[11.5px]'
  return (
    <div className="flex gap-0.5 rounded-xl border border-line bg-surface-2 p-1">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-2 font-bold transition-all ${pad} ${
              active ? 'text-white shadow-glow' : 'text-muted'
            }`}
            style={active ? { backgroundImage: GRADIENTS.brand } : undefined}
          >
            {opt.icon}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function Tag({ children, tone = 'accent' }) {
  const tones = {
    accent: 'text-accent bg-accent-soft',
    ink: 'text-white',
    muted: 'text-muted bg-line-soft',
    success: 'text-success bg-success-soft',
    danger: 'text-danger bg-danger-soft',
  }
  const style = tone === 'ink' ? { backgroundImage: GRADIENTS.brand } : undefined
  return (
    <span
      className={`inline-block rounded-full px-2 py-[3px] text-[9px] font-bold uppercase tracking-[.04em] ${tones[tone]}`}
      style={style}
    >
      {children}
    </span>
  )
}

export function StatCell({ value, label, mono = true }) {
  return (
    <div className="bg-surface px-2 py-1.5 text-center">
      <div className={`text-[15px] font-bold leading-none tabnums ${mono ? 'mono' : ''}`}>
        {value}
      </div>
      <div className="mt-1 text-[8px] font-bold uppercase tracking-[.08em] text-faint">
        {label}
      </div>
    </div>
  )
}

/** Chip de estadística con degradado — para dashboards más vivos. */
export function StatPill({ value, label, tone = 'brand', icon: Icon }) {
  return (
    <div className="relative overflow-hidden rounded-2xl p-3 text-white shadow-card" style={{ backgroundImage: GRADIENTS[tone] || GRADIENTS.brand }}>
      <div className="flex items-center justify-between gap-1">
        <div className="mono text-[19px] font-extrabold leading-none tabnums">{value}</div>
        {Icon && <Icon size={15} className="on-ink-soft" />}
      </div>
      <div className="mt-1.5 text-[8.5px] font-bold uppercase tracking-[.06em] on-ink-soft">{label}</div>
    </div>
  )
}

/** Barra de progreso simple hacia un objetivo (0–100). */
export function ProgressBar({ pct, tone = 'brand', className = '' }) {
  const clamped = Math.max(0, Math.min(100, pct))
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-line-soft ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${clamped}%`, backgroundImage: GRADIENTS[tone] || GRADIENTS.brand }}
      />
    </div>
  )
}

export function IconButton({ icon: Icon, label, onClick, active = false, className = '' }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-xl border transition-colors active:scale-95 ${
        active ? 'border-transparent text-white shadow-card' : 'border-line text-muted'
      } ${className}`}
      style={active ? { backgroundImage: GRADIENTS.brand } : undefined}
    >
      <Icon size={15} />
    </button>
  )
}

/** Color representativo (sólido) de cada tono, para bordes/íconos fuera de superficies con gradiente completo. */
export const TONE_COLOR = {
  brand: 'var(--grad-1)',
  cool: 'var(--grad-cool-1)',
  warm: 'var(--grad-warm-1)',
  success: 'var(--grad-success-1)',
}

export { GRADIENTS }
