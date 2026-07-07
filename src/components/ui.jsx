export function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-xl border border-line bg-surface shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-2">
      <div>
        {eyebrow && (
          <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-[.12em] text-accent">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[15px] font-bold leading-tight tracking-[-.01em]">{title}</h2>
        {description && <p className="mt-0.5 text-[11px] leading-snug text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface px-5 py-8 text-center">
      {Icon && (
        <div className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-accent">
          <Icon size={17} />
        </div>
      )}
      <p className="text-[13px] font-semibold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-[32ch] text-[12px] text-muted">{text}</p>}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-0.5 block text-[9px] font-semibold uppercase tracking-[.1em] text-faint">
        {label}
      </span>
      {children}
      {hint && <span className="mt-0.5 block text-[10px] text-muted">{hint}</span>}
    </label>
  )
}

export function Segmented({ options, value, onChange, size = 'md' }) {
  const pad = size === 'sm' ? 'py-1 text-[10.5px]' : 'py-1.5 text-[11.5px]'
  return (
    <div className="flex gap-0.5 rounded-lg border border-line bg-paper p-0.5">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 font-semibold transition-colors ${pad} ${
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
      className={`inline-block rounded px-1.5 py-[2px] text-[9px] font-semibold uppercase tracking-[.04em] ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function StatCell({ value, label, mono = true }) {
  return (
    <div className="bg-surface px-2 py-1.5 text-center">
      <div className={`text-[15px] font-medium leading-none tabnums ${mono ? 'mono' : ''}`}>
        {value}
      </div>
      <div className="mt-1 text-[8px] font-medium uppercase tracking-[.08em] text-faint">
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
      className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors active:scale-95 ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'
      } ${className}`}
    >
      <Icon size={15} />
    </button>
  )
}
