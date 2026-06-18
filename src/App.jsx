import { lazy, Suspense, useState } from 'react'
import BottomNav from './components/BottomNav.jsx'
import TrainingView from './views/TrainingView.jsx'

// Las vistas con gráficos (Recharts) se cargan bajo demanda para que
// la pantalla de Entreno arranque liviana.
const MeasurementsView = lazy(() => import('./views/MeasurementsView.jsx'))
const AnalysisView = lazy(() => import('./views/AnalysisView.jsx'))
const SettingsView = lazy(() => import('./views/SettingsView.jsx'))

function ViewFallback() {
  return (
    <div className="mx-auto max-w-app px-4 pt-10 text-center text-[13px] text-faint">Cargando…</div>
  )
}

export default function App() {
  const [tab, setTab] = useState('train')

  return (
    <div className="min-h-screen">
      <Suspense fallback={<ViewFallback />}>
        {tab === 'train' && <TrainingView />}
        {tab === 'measure' && <MeasurementsView />}
        {tab === 'analysis' && <AnalysisView />}
        {tab === 'settings' && <SettingsView />}
      </Suspense>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
