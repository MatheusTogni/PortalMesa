<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'

const props = defineProps({
  icon: { type: String, required: true },
  tipo: {
    type: String,
    default: 'neutro',
    validator: (v) => ['consulta', 'grava', 'exclui', 'seguranca', 'neutro'].includes(v),
  },
  size: { type: String, default: 'large' },
  ariaLabel: { type: String, default: undefined },
})
defineEmits(['click'])

const SEVERIDADE = {
  consulta: undefined,
  grava: 'success',
  exclui: 'danger',
  seguranca: 'warn',
  neutro: 'secondary',
}

const severity = computed(() => SEVERIDADE[props.tipo])
</script>

<template>
  <Button
    v-tooltip.top="ariaLabel"
    :icon="icon"
    :severity="severity"
    :size="size"
    :aria-label="ariaLabel"
    :text="true"
    @click="$emit('click')"
  />
</template>
