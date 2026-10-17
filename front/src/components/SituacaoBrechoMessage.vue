<script setup>
import { computed } from 'vue'
import Message from 'primevue/message'
import { formatDate } from '@/utils/date'

const props = defineProps({
  situacao: { type: Object, required: true },
})

const ultimaRetirada = computed(() => {
  const ultima = props.situacao.ultima_retirada
  if (!ultima) return 'Nunca retirou no brechó.'
  return `Última retirada no brechó: ${formatDate(ultima.data)} (${ultima.tipo === 'venda' ? 'venda' : 'doação'}).`
})
</script>

<template>
  <Message :severity="situacao.pode ? 'success' : 'error'">
    <div>{{ ultimaRetirada }}</div>
    <div v-if="situacao.pode">Apta para retirar no brechó este mês.</div>
    <div v-for="motivo in situacao.motivos" v-else :key="motivo">{{ motivo }}</div>
  </Message>
</template>
