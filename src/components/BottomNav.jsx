import { Dumbbell, LineChart, Ruler, Settings } from 'lucide-react'

const ITEMS = [
  { id: 'train', label: 'Entreno', icon: Dumbbell },
  { id: 'measure', label: 'Medidas', icon: Ruler },
  { id: 'analysis', label: 'Progreso', icon: LineChart },
  { id: 'settings', label: 'Ajustes', icon: Settings },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav
      className="bar-blur fixed inset-x-0 bottom-0 z-30 border-t border-line"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-app items-stretch gap-1 px-2 py-1.5">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const on = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`relative flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[9.5px] font-bold tracking-[.02em] transition-all ${
                on ? 'text-white shadow-glow' : 'text-faint'
              }`}
              style={
                on
                  ? { backgroundImage: 'linear-gradient(135deg, var(--grad-1), var(--grad-2) 62%, var(--grad-3))' }
                  : undefined
              }
              aria-current={on ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={on ? 2.4 : 1.9} />
              {item.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
