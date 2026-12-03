<script setup>
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'

defineProps({
  searchPlaceholder: { type: String, default: undefined },
})

const search = defineModel('search', { type: String, default: '' })

const emit = defineEmits(['search-enter'])
</script>

<template>
  <div class="list-toolbar" :class="{ 'no-search': !searchPlaceholder }">
    <div v-if="searchPlaceholder || $slots.filters" class="toolbar-search-row">
      <IconField v-if="searchPlaceholder" class="toolbar-search">
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" :placeholder="searchPlaceholder" fluid @keyup.enter="emit('search-enter')" />
      </IconField>

      <div v-if="$slots.filters" class="toolbar-filters">
        <slot name="filters" />
      </div>
    </div>

    <div v-if="$slots.actions" class="toolbar-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.list-toolbar.no-search {
  justify-content: flex-end;
}

.toolbar-search-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
}

.toolbar-search {
  flex: 0 1 420px;
  min-width: 0;
}

.toolbar-search :deep(.p-inputtext) {
  background: var(--surface);
  border-color: var(--border);
}

.toolbar-filters,
.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .list-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    margin-bottom: 16px;
  }

  .toolbar-search {
    flex: 1 1 auto;
  }

  /* Filtro que é campo (Select etc.), e não botão: desce para uma linha própria, com a largura toda. */
  .toolbar-search-row {
    flex-wrap: wrap;
  }

  .toolbar-filters:has(.p-floatlabel) {
    flex: 1 1 100%;
  }

  .toolbar-filters :deep(.p-button-label) {
    display: none;
  }

  .toolbar-filters :deep(.p-button) {
    gap: 0;
  }

  .toolbar-actions > :deep(.p-button) {
    flex: 1;
  }
}
</style>
