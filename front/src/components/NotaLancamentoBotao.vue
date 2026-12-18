<script setup>
import IconButton from '@/components/IconButton.vue'

// Ícone da nota fiscal de um lançamento, igual na tabela e nos cartões do celular.
defineProps({
  lancamento: { type: Object, required: true },
  enviando: { type: Boolean, default: false },
  progresso: { type: String, default: '' },
  podeEditar: { type: Boolean, default: false },
})

defineEmits(['ver', 'anexar'])
</script>

<template>
  <template v-if="lancamento.valor < 0">
    <i v-if="enviando" v-tooltip.top="progresso" class="pi pi-spin pi-spinner nota-icone" :aria-label="progresso" />
    <span v-else-if="lancamento.qtd_notas" class="nota-com-qtd">
      <IconButton
        icon="pi pi-file"
        tipo="consulta"
        :aria-label="lancamento.qtd_notas > 1 ? `Ver nota fiscal (${lancamento.qtd_notas} arquivos)` : 'Ver nota fiscal'"
        @click="$emit('ver', lancamento)"
      />
      <span v-if="lancamento.qtd_notas > 1" class="nota-qtd">{{ lancamento.qtd_notas }}</span>
    </span>
    <IconButton
      v-else-if="podeEditar"
      icon="pi pi-paperclip"
      tipo="grava"
      aria-label="Anexar nota fiscal"
      @click="$emit('anexar', lancamento)"
    />
    <span v-else v-tooltip.top="'Sem nota fiscal'" class="nota-icone" aria-label="Sem nota fiscal">—</span>
  </template>
</template>

<style scoped>
.nota-com-qtd {
  position: relative;
  display: inline-flex;
}

.nota-qtd {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: var(--brand);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  pointer-events: none;
}

.nota-icone {
  display: inline-flex;
  width: 36px;
  justify-content: center;
  color: var(--p-text-muted-color);
}
</style>
