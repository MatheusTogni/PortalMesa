import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import { localePtBR } from './config/primevue-locale'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'
import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'
import { registerSW } from 'virtual:pwa-register'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'
import './style.css'
import App from './App.vue'
import router from './router'
import { iniciarTema } from './composables/useTema'

iniciarTema()

const MesaPreset = definePreset(Aura, {
  // Rótulo dentro do campo (FloatLabel variant="in") com altura próxima à dos botões.
  components: {
    floatlabel: {
      in: {
        input: { paddingTop: '1.125rem', paddingBottom: '0.25rem' },
        active: { top: '0.3125rem' },
      },
    },
  },
  semantic: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#2563eb',
      600: '#1d4ed8',
      700: '#1e40af',
      800: '#1e3a8a',
      900: '#1e3a76',
      950: '#172554',
    },
    // Superfícies em tons de azul-acinzentado (slate) nos dois temas, para combinar com o azul da marca.
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff', 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8',
          500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a', 950: '#020617',
        },
      },
      dark: {
        surface: {
          0: '#ffffff', 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8',
          500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#111a2e', 950: '#0a1020',
        },
        primary: {
          color: '{primary.500}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.400}',
          activeColor: '{primary.300}',
        },
      },
    },
    formField: {
      focusBorderColor: '{primary.500}',
      borderRadius: '10px',
      paddingX: '0.875rem',
      paddingY: '0.5rem',
      sm: {
        paddingX: '0.75rem',
        paddingY: '0.375rem',
      },
      lg: {
        paddingX: '1rem',
        paddingY: '0.75rem',
      },
    },
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  locale: localePtBR,
  theme: {
    preset: MesaPreset,
    options: {
      darkModeSelector: '.app-dark',
    },
  },
})
app.use(ToastService)
app.use(ConfirmationService)
app.directive('tooltip', Tooltip)

app.mount('#app')

registerSW({ immediate: true })
