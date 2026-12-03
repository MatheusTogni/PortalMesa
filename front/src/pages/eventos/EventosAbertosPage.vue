<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'
import { formatDate } from '@/utils/date'
import EmptyState from '@/components/EmptyState.vue'

const router = useRouter()
const { notify } = useNotify()

const eventos = ref([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const { data } = await eventosApi.abertos()
    eventos.value = data
    if (data.length === 1) router.replace(`/eventos/${data[0].id}`)
  } catch {
    notify('Erro ao carregar eventos', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="eventos-page">
    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="eventos.length === 0" icon="pi pi-ticket" message="Nenhum evento aberto no momento">
      <template #action>
        <Button label="Atualizar" icon="pi pi-refresh" class="btn-soft" @click="load" />
      </template>
    </EmptyState>

    <template v-else>
      <p class="instrucao">Toque no evento para registrar as vendas</p>
      <div class="lista">
        <button v-for="e in eventos" :key="e.id" type="button" class="evento-card" @click="router.push(`/eventos/${e.id}`)">
          <i class="pi pi-ticket evento-icone" />
          <span class="evento-info">
            <span class="evento-nome">{{ e.nome }}</span>
            <span class="evento-data"><i class="pi pi-calendar" /> {{ formatDate(e.data) }}</span>
          </span>
          <i class="pi pi-chevron-right" />
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.eventos-page {
  max-width: 720px;
  margin: 0 auto;
}

.instrucao {
  margin: 0 0 14px;
  color: var(--p-text-muted-color);
}

.lista {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.evento-card {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  min-height: 88px;
  padding: 18px 20px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.evento-card:active {
  transform: scale(0.99);
}

.evento-icone {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: rgba(234, 88, 12, 0.12);
  color: #ea580c;
  font-size: 1.5rem;
}

.evento-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.evento-nome {
  font-size: 1.2rem;
  font-weight: 700;
}

.evento-data {
  color: var(--p-text-muted-color);
}
</style>
