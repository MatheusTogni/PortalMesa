import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'
import { registerSW } from 'virtual:pwa-register'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'
import './style.css'
import App from './App.vue'
import router from './router'

const MesaPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#f3f7fc',
      100: '#e3ecf7',
      200: '#c3d7ef',
      300: '#97b9e2',
      400: '#6b9bd6',
      500: '#3f7eca',
      600: '#316cb4',
      700: '#2b5e9c',
      800: '#244f84',
      900: '#1e416c',
      950: '#142b48',
    },
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: MesaPreset,
    options: {
      darkModeSelector: '.app-dark',
    },
  },
  pt: {
    button: {
      root: { class: 'p-button-sm' },
    },
  },
})
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')

registerSW({ immediate: true })
