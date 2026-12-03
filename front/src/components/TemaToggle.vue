<script setup>
import IconButton from '@/components/IconButton.vue'
import { useTema } from '@/composables/useTema'

const { escuro, alternarTema } = useTema()
</script>

<template>
  <IconButton
    :icon="escuro ? 'pi pi-sun' : 'pi pi-moon'"
    :aria-label="escuro ? 'Usar tema claro' : 'Usar tema escuro'"
    @click="alternarTema"
  />
</template>
