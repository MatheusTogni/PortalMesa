<script setup>
// PrimeIcons não tem comida/bebida: desenhos do Lucide (licença ISC), em traço e com a cor do texto,
// para combinar com os `pi pi-*`. Tamanho = font-size do pai.
defineProps({
  tipo: { type: String, required: true }, // 'comida' | 'bebida'
})
</script>

<template>
  <svg
    class="comida-bebida-icone"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="tipo === 'comida'">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </template>
    <template v-else>
      <path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8" />
      <path d="M5 8h14" />
      <path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" />
      <path d="m12 8 1-6h2" />
    </template>
  </svg>
</template>

<style scoped>
.comida-bebida-icone {
  width: 1em;
  height: 1em;
  flex-shrink: 0;
  vertical-align: -0.125em;
}
</style>
