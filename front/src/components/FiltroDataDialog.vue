<script setup>
import { ref, computed } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  filtro: { type: String, required: true },
  customStart: { type: Date, default: null },
  customEnd: { type: Date, default: null },
})

const emit = defineEmits(['update:modelValue', 'apply'])

const filters = [
  { label: 'Tudo', value: 'all', icon: 'pi pi-calendar' },
  { label: 'Este mês', value: 'month', icon: 'pi pi-calendar' },
  { label: 'Esta semana', value: 'week', icon: 'pi pi-calendar' },
  { label: 'Hoje', value: 'today', icon: 'pi pi-calendar' },
  { label: 'Personalizado', value: 'custom', icon: 'pi pi-sliders-h' },
]

const filtroSelecionado = ref(props.filtro)
const customDateStart = ref(props.customStart)
const customDateEnd = ref(props.customEnd)

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

function open() {
  filtroSelecionado.value = props.filtro
  customDateStart.value = props.customStart
  customDateEnd.value = props.customEnd
}

function selectFilter(value) {
  filtroSelecionado.value = value
  if (value !== 'custom') {
    emit('apply', { filtro: value })
    visible.value = false
  }
}

function applyCustomFilter() {
  if (!customDateStart.value || !customDateEnd.value) return
  emit('apply', { filtro: 'custom', customStart: customDateStart.value, customEnd: customDateEnd.value })
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:visible="visible" modal :draggable="false" :style="{ width: '340px' }" @show="open">
    <template #header><span class="font-bold">Filtrar por período</span></template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="visible = false" />
    </template>

    <div class="filter-options">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-option"
        :class="{ active: filtroSelecionado === f.value }"
        @click="selectFilter(f.value)"
      >
        <i :class="f.icon" />
        {{ f.label }}
      </button>
    </div>

    <template v-if="filtroSelecionado === 'custom'">
      <div class="section-divider" />
      <FloatLabel variant="in" class="mb-4">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker id="dataInicial" v-model="customDateStart" fluid dateFormat="dd/mm/yy" />
        </IconField>
        <label for="dataInicial">Data inicial</label>
      </FloatLabel>
      <FloatLabel variant="in" class="mb-1">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker id="dataFinal" v-model="customDateEnd" fluid dateFormat="dd/mm/yy" />
        </IconField>
        <label for="dataFinal">Data final</label>
      </FloatLabel>
      <div class="actions-row">
        <Button label="Fechar" severity="secondary" class="flex-1 btn-soft" @click="visible = false" />
        <Button label="Buscar" class="flex-1" :disabled="!customDateStart || !customDateEnd" @click="applyCustomFilter" />
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
.filter-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--p-content-border-color);
  background: transparent;
  color: var(--p-text-color);
  font-size: 16px;
  cursor: pointer;
  text-align: left;
}

.filter-option.active {
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  border-color: var(--brand);
  color: var(--brand-dark);
  font-weight: 600;
}

.section-divider {
  height: 1px;
  background: var(--p-content-border-color);
  margin: 16px 0;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.flex-1 {
  flex: 1;
}
</style>
