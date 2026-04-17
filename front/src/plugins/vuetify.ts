/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import '../styles/layers.css'
import 'vuetify/styles'

export default createVuetify({
  theme: {
    defaultTheme: 'dark',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#305039',
          'primary-darken-1': '#213827',
          secondary: '#4B5459',
          success: '#2E7D52',
          warning: '#C07A00',
          error: '#C62828',
          info: '#1565C0',
          background: '#4B5459',
          surface: '#F4F6F4',
          'on-background': '#FFFFFF',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#5A8C6A',
          'primary-darken-1': '#305039',
          secondary: '#6B7880',
          success: '#4CAF7D',
          warning: '#FFB300',
          error: '#EF5350',
          info: '#42A5F5',
          background: '#2E3539',
          surface: '#374147',
          'on-background': '#FFFFFF',
        },
      },
    },
  },
  display: {
    mobileBreakpoint: 'md',
    thresholds: { xs: 0, sm: 600, md: 840, lg: 1145, xl: 1545, xxl: 2138 },
  },
  defaults: {
    VTextField: { variant: 'outlined', rounded: 'lg', hideDetails: 'auto' },
    VSelect: { variant: 'outlined', rounded: 'lg', hideDetails: 'auto' },
    VTextarea: { variant: 'outlined', rounded: 'lg', hideDetails: 'auto' },
  },
})
