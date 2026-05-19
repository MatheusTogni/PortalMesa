/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

import { createVuetify } from 'vuetify'
import { aliases } from 'vuetify/iconsets/mdi-svg'
import type { IconSet, IconProps } from 'vuetify'
import { h } from 'vue'
import {
  mdiArrowLeft,
  mdiHandHeart,
  mdiLogout,
  mdiHanger,
  mdiAccountGroup,
  mdiSwapHorizontal,
  mdiClose,
  mdiChartBar,
  mdiMapMarker,
  mdiMapMarkerOutline,
  mdiCalendarCheck,
  mdiShoeFormal,
  mdiStar,
  mdiRocketLaunchOutline,
  mdiOpenInNew,
  mdiText,
  mdiWidgetsOutline,
  mdiAccountGroupOutline,
  mdiArrowUpCircle,
  mdiChevronRight,
  mdiAlertCircleOutline,
  mdiAccountOutline,
  mdiPhoneOutline,
  mdiHomeOutline,
  mdiAccountChildOutline,
  mdiAccountPlus,
  mdiAccount,
  mdiPhone,
  mdiHome,
  mdiPencilOutline,
  mdiDeleteOutline,
  mdiInboxOutline,
  mdiMagnify,
  mdiAccountOffOutline,
  mdiLockOutline,
  mdiEyeOffOutline,
  mdiEyeOutline,
  mdiLogin,
} from '@mdi/js'
import '../styles/layers.css'
import 'vuetify/styles'

const iconPaths: Record<string, string> = {
  'arrow-left': mdiArrowLeft,
  'hand-heart': mdiHandHeart,
  logout: mdiLogout,
  hanger: mdiHanger,
  'account-group': mdiAccountGroup,
  'swap-horizontal': mdiSwapHorizontal,
  close: mdiClose,
  'chart-bar': mdiChartBar,
  'map-marker': mdiMapMarker,
  'map-marker-outline': mdiMapMarkerOutline,
  'calendar-check': mdiCalendarCheck,
  'shoe-formal': mdiShoeFormal,
  star: mdiStar,
  'rocket-launch-outline': mdiRocketLaunchOutline,
  'open-in-new': mdiOpenInNew,
  text: mdiText,
  'widgets-outline': mdiWidgetsOutline,
  'account-group-outline': mdiAccountGroupOutline,
  'arrow-up-circle': mdiArrowUpCircle,
  'chevron-right': mdiChevronRight,
  'alert-circle-outline': mdiAlertCircleOutline,
  'account-outline': mdiAccountOutline,
  'phone-outline': mdiPhoneOutline,
  'home-outline': mdiHomeOutline,
  'account-child-outline': mdiAccountChildOutline,
  'account-plus': mdiAccountPlus,
  account: mdiAccount,
  phone: mdiPhone,
  home: mdiHome,
  'pencil-outline': mdiPencilOutline,
  'delete-outline': mdiDeleteOutline,
  'inbox-outline': mdiInboxOutline,
  magnify: mdiMagnify,
  'account-off-outline': mdiAccountOffOutline,
  'lock-outline': mdiLockOutline,
  'eye-off-outline': mdiEyeOffOutline,
  'eye-outline': mdiEyeOutline,
  login: mdiLogin,
}

const mdiCustom: IconSet = {
  component: (props: IconProps) => {
    const name = String(props.icon).replace(/^mdi-/, '')
    const path = iconPaths[name] ?? ''
    return h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      role: 'img',
      'aria-hidden': 'true',
      style: 'width: 1em; height: 1em; fill: currentColor; display: inline-block;',
    }, [h('path', { d: path })])
  },
}

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi: mdiCustom },
  },
  theme: {
    defaultTheme: 'dark',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#3E7DCA',
          'primary-darken-1': '#2B5C9E',
          secondary: '#576470',
          success: '#2E7D52',
          warning: '#C07A00',
          error: '#C62828',
          info: '#1565C0',
          background: '#576470',
          surface: '#F4F6F4',
          'on-background': '#FFFFFF',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#3E7DCA',
          'primary-darken-1': '#2B5C9E',
          secondary: '#6B7880',
          success: '#4CAF7D',
          warning: '#FFB300',
          error: '#EF5350',
          info: '#42A5F5',
          background: '#3B4855',
          surface: '#44525F',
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
