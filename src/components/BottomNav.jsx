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
      <div className="mx-auto flex max-w-app items-stretch">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const on = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 px-1 pb-1.5 pt-2 text-[9px] font-semibold tracking-[.02em] transition-colors ${
                on ? 'text-accent' : 'text-faint'
              }`}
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
