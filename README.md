# Rutina · PWA de Hipertrofia, Postura & Pádel

App PWA de alto rendimiento para registrar entrenamientos, mediciones antropométricas y
analítica de progreso. **100 % local** (todo en `localStorage`), instalable y offline.

- **Stack:** React (Vite) · Tailwind CSS · Recharts · Lucide React
- **Persistencia:** `localStorage` + Backup/Restore por archivo JSON
- **PWA:** `manifest` + Service Worker (vite-plugin-pwa) → instalable y offline
- **Diseño:** fiel a `rutina-v2.html` (IBM Plex, tokens `--paper/--ink/--accent`, mobile-first)

## Funcionalidades

**Entrenamiento**
- Registro de peso, reps y **RPE** por serie.
- **Volumen** automático (Series × Reps × Peso) y **1RM estimado** (Epley: `peso × (1 + reps/30)`).
- **Autocompletado** inteligente con la sesión de la semana anterior.
- **Timer de descanso** flotante, configurable según ejercicio grande/chico.
- **Swap** de ejercicios manteniendo la continuidad estadística del grupo muscular.
- **Agregar ejercicios** propios a cualquier día (con su grupo muscular) para sumar volumen — su carga cuenta en la analítica.
- **Reordenar** los ejercicios del día (modo "Reordenar" con flechas).
- **Notas de sesión** y **estado diario** (Entreno / Cardio / Rest).

**Mediciones & progresión**
- Peso, % grasa y medidas (cuello, hombros, pecho, cintura, cadera, bíceps, cuádriceps, gemelos).
- **Análisis predictivo:** proyección de fecha para alcanzar el peso objetivo (regresión de las últimas 4 semanas).
- **Radar de progreso** (spider chart): equilibrio tren superior vs. inferior.

**Análisis & gestión**
- Gráficos de **línea** (cargas / peso corporal) y **torta** (volumen por grupo muscular).
- **Sobrecarga progresiva:** tabla de ejercicios clave con incremento porcentual semanal.
- **Dashboard de recuperación:** entreno vs. descanso para evitar el sobreentrenamiento.

---

## Guía de comandos

### 1. Iniciar el proyecto (requisitos)

Necesitás [Node.js](https://nodejs.org) 18+ (probado en Node 20/24). Ya estás parado en la
carpeta del proyecto (`gym-metricas`), así que no hace falta crear nada con `npm create`.

```bash
# Verificá Node y npm
node --version
npm --version
```

### 2. Instalar dependencias y correr en desarrollo

```bash
npm install        # instala dependencias
npm run dev        # servidor de desarrollo (http://localhost:5173)

npm run build      # build de producción → carpeta dist/
npm run preview    # previsualizar el build localmente
```

> El Service Worker está desactivado en `dev`. Para probar la instalación/offline usá
> `npm run build && npm run preview`.

### 3. Subir a GitHub

```bash
git init
git add .
git commit -m "feat: PWA de rutina (React + Vite + Tailwind + Recharts)"

# Creá el repo en https://github.com/new y luego:
git branch -M main
git remote add origin https://github.com/<TU_USUARIO>/gym-metricas.git
git push -u origin main
```

Con GitHub CLI (`gh`) es aún más rápido:

```bash
gh repo create gym-metricas --public --source=. --remote=origin --push
```

### 4. Desplegar en Vercel

**Opción A — Dashboard (recomendada):**

1. Entrá a <https://vercel.com/new> e importá el repo `gym-metricas`.
2. Vercel detecta **Vite** automáticamente. Confirmá:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Deploy.** Cada `git push` a `main` redepliega solo.

**Opción B — Vercel CLI:**

```bash
npm i -g vercel
vercel          # primer deploy (preview)
vercel --prod   # deploy a producción
```

El archivo [`vercel.json`](vercel.json) ya define framework, build, output y el rewrite SPA.

---

## Instalar como app (PWA)

- **Android / Chrome:** menú ⋮ → "Instalar app" / "Agregar a pantalla de inicio".
- **iOS / Safari:** Compartir → "Agregar a inicio".
- **Escritorio:** ícono de instalar en la barra de direcciones.

Una vez instalada funciona sin conexión. **Tip:** hacé un backup (Ajustes → Descargar JSON)
antes de cambiar de dispositivo o limpiar el navegador.

## Estructura

```
gym-metricas/
├── index.html
├── vite.config.js          # Vite + vite-plugin-pwa (manifest + SW)
├── tailwind.config.js      # tokens del diseño original como utilidades
├── vercel.json             # config de deploy (framework, SPA rewrite)
├── public/                 # íconos PWA (svg)
└── src/
    ├── main.jsx            # providers (estado + timer)
    ├── App.jsx             # shell + navegación inferior
    ├── index.css           # variables --paper/--ink/--accent + base
    ├── data/routine.js     # rutina (extraída de rutina-v2.html)
    ├── lib/                # calc, analytics, storage (backup/restore)
    ├── hooks/              # useThemeColors (Recharts + tema)
    ├── store/              # AppContext (localStorage) + TimerContext
    ├── components/         # UI, tarjetas de ejercicio, set logger, swap…
    └── views/              # Entreno · Mediciones · Análisis · Ajustes
```

> `rutina-v2.html` se conserva como referencia de diseño; la app vive en `src/`.
