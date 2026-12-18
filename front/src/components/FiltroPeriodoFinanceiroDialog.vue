<script setup>
import { ref, computed } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'
import { calcularPeriodo } from '@/utils/periodo'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  opcao: { type: String, required: true },
})

const emit = defineEmits(['update:modelValue', 'apply'])

const opcoes = [
  { label: 'Este mês', value: 'mes_atual', icon: 'pi pi-calendar' },
  { label: 'Mês anterior', value: 'mes_anterior', icon: 'pi pi-calendar-minus' },
  { label: 'Escolher mês', value: 'mes', icon: 'pi pi-calendar' },
  { label: 'Um dia', value: 'dia', icon: 'pi pi-calendar-clock' },
  { label: 'Personalizado', value: 'personalizado', icon: 'pi pi-sliders-h' },
  { label: 'Todo o período', value: 'todos', icon: 'pi pi-history' },
]

const selecionada = ref(props.opcao)
const mes = ref(null)
const dia = ref(null)
const inicio = ref(null)
const fim = ref(null)

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

function aoAbrir() {
  selecionada.value = props.opcao
}

function aplicar(opcao, valores) {
  emit('apply', calcularPeriodo(opcao, valores))
  visible.value = false
}

function selecionar(value) {
  selecionada.value = value
  if (['todos', 'mes_atual', 'mes_anterior'].includes(value)) aplicar(value)
}

const podeBuscar = computed(() => {
  if (selecionada.value === 'mes') return !!mes.value
  if (selecionada.value === 'dia') return !!dia.value
  return !!inicio.value && !!fim.value && inicio.value <= fim.value
})

function buscar() {
  if (!podeBuscar.value) return
  aplicar(selecionada.value, { mes: mes.value, dia: dia.value, inicio: inicio.value, fim: fim.value })
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :draggable="false" :style="{ width: '360px' }" @show="aoAbrir">
    <template #header><span class="font-bold">Filtrar por período</span></template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="visible = false" />
    </template>

    <div class="filter-options">
      <button
        v-for="o in opcoes"
        :key="o.value"
        class="filter-option"
        :class="{ active: selecionada === o.value }"
        @click="selecionar(o.value)"
      >
        <i :class="o.icon" />
        {{ o.label }}
      </button>
    </div>

    <template v-if="['mes', 'dia', 'personalizado'].includes(selecionada)">
      <div class="section-divider" />

      <FloatLabel v-if="selecionada === 'mes'" variant="in" class="mb-1">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker id="filtroMes" v-model="mes" view="month" dateFormat="mm/yy" fluid />
        </IconField>
        <label for="filtroMes">Mês</label>
      </FloatLabel>

      <FloatLabel v-else-if="selecionada === 'dia'" variant="in" class="mb-1">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker id="filtroDia" v-model="dia" dateFormat="dd/mm/yy" fluid />
        </IconField>
        <label for="filtroDia">Dia</label>
      </FloatLabel>

      <template v-else>
        <FloatLabel variant="in" class="mb-4">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker id="filtroInicio" v-model="inicio" dateFormat="dd/mm/yy" fluid />
          </IconField>
          <label for="filtroInicio">Data inicial</label>
        </FloatLabel>
        <FloatLabel variant="in" class="mb-1">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker id="filtroFim" v-model="fim" dateFormat="dd/mm/yy" :minDate="inicio ?? undefined" fluid />
          </IconField>
          <label for="filtroFim">Data final</label>
        </FloatLabel>
      </template>

      <div class="actions-row">
        <Button label="Fechar" severity="danger" class="flex-1" @click="visible = false" />
        <Button label="Buscar" class="flex-1" :disabled="!podeBuscar" @click="buscar" />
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
