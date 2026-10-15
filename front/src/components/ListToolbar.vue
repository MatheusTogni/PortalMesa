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
    <IconField v-if="searchPlaceholder" class="toolbar-search">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" :placeholder="searchPlaceholder" fluid @keyup.enter="emit('search-enter')" />
    </IconField>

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
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.list-toolbar.no-search {
  justify-content: flex-end;
}

.toolbar-search {
  flex: 1 1 260px;
}

.toolbar-search :deep(.p-inputtext) {
  background: #ffffff;
  border-color: var(--border);
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
