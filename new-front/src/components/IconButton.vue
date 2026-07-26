<script setup>
import Button from 'primevue/button'

defineProps({
  icon: { type: String, required: true },
  severity: { type: String, default: 'secondary' },
  outlined: { type: Boolean, default: true },
  size: { type: String, default: undefined },
  ariaLabel: { type: String, default: undefined },
})
defineEmits(['click'])
</script>

<template>
  <Button
    :icon="icon"
    :severity="severity"
    :outlined="outlined"
    :size="size"
    :aria-label="ariaLabel"
    rounded
    :text="false"
    @click="$emit('click')"
  />
</template>
