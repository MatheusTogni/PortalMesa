<script setup>
import InputIcon from 'primevue/inputicon'
import { ICONES_CAMPO } from '@/config/icones-campo.js'

defineProps({
  campo: { type: String, required: true, validator: (v) => v in ICONES_CAMPO },
})
</script>

<template>
  <InputIcon :class="ICONES_CAMPO[campo]" />
</template>
