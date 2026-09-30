<script setup>
import Button from 'primevue/button'

defineProps({
  icon: { type: String, required: true },
  severity: { type: String, default: 'secondary' },
  outlined: { type: Boolean, default: false },
  size: { type: String, default: 'large' },
  ariaLabel: { type: String, default: undefined },
})
defineEmits(['click'])
</script>

<template>
  <Button
    v-tooltip.top="ariaLabel"
    :icon="icon"
    :severity="severity"
    :outlined="outlined"
    :size="size"
    :aria-label="ariaLabel"
    :text="true"
    @click="$emit('click')"
  />
</template>
