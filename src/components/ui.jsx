// Primitivas de UI compartidas, fieles a los tokens del diseno original.

export function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-2xl border border-line bg-surface shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[.14em] text-accent">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[18px] font-bold leading-tight tracking-[-.01em]">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center">
      {Icon && (
        <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent">
          <Icon size={20} />
        </div>
      )}
      <p className="text-[15px] font-semibold">{title}</p>
      {text && <p className="mx-auto mt-1.5 max-w-[34ch] text-[13px] text-muted">{text}</p>}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[.1em] text-faint">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  )
}

export function Segmented({ options, value, onChange, size = 'md' }) {
  const pad = size === 'sm' ? 'py-1.5 text-[11px]' : 'py-2 text-[12.5px]'
  return (
    <div className="flex gap-1 rounded-xl border border-line bg-paper p-1">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 font-semibold transition-colors ${pad} ${
              active ? 'bg-ink text-paper' : 'text-muted'
            }`}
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
    ink: 'text-paper bg-ink',
    muted: 'text-muted bg-line-soft',
  }
  return (
    <span
      className={`inline-block rounded-md px-2 py-[3px] text-[9.5px] font-semibold uppercase tracking-[.05em] ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function StatCell({ value, label, mono = true }) {
  return (
    <div className="bg-surface px-2 py-2 text-center">
      <div className={`text-[17px] font-medium leading-none tabnums ${mono ? 'mono' : ''}`}>
        {value}
      </div>
      <div className="mt-1.5 text-[8.5px] font-medium uppercase tracking-[.1em] text-faint">
        {label}
      </div>
    </div>
  )
}

export function IconButton({ icon: Icon, label, onClick, active = false, className = '' }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors active:scale-95 ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
      } ${className}`}
    >
      <Icon size={16} />
    </button>
  )
}
