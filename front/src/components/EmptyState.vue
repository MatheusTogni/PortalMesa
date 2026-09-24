<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  icon: { type: String, default: 'pi pi-inbox' },
  message: { type: String, default: 'Nenhum resultado encontrado' },
})
</script>

<template>
  <div class="empty-state">
    <i v-if="loading" class="pi pi-spin pi-spinner empty-state-icon" />
    <template v-else>
      <i :class="icon" class="empty-state-icon" />
      <p class="empty-state-message">{{ message }}</p>
      <div v-if="$slots.action" class="empty-state-action"><slot name="action" /></div>
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 0;
  text-align: center;
}

.empty-state-icon {
  font-size: 2.5rem;
  color: var(--p-text-muted-color);
  opacity: 0.5;
}

.empty-state-message {
  font-size: 14px;
  color: var(--p-text-muted-color);
  margin: 0;
}

.empty-state-action {
  margin-top: 4px;
}
</style>
