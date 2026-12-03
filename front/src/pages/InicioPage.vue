<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useFavoritos } from '@/composables/useFavoritos'
import { modulosConfig } from '@/config/modulos.js'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { criancasApi } from '@/api/criancas.api'
import { oficinasApi } from '@/api/oficinas.api'
import ListItemCard from '@/components/ListItemCard.vue'
import { parseLocalDate } from '@/utils/date'

const router = useRouter()
const auth = useAuthStore()
const { favoritos } = useFavoritos()

const primeiroNome = computed(() => (auth.user?.nome ?? '').split(' ')[0])
const saudacao = (() => {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
})()

const atalhos = computed(() => [
  auth.hasModulo('roupas') && { modulo: 'roupas', label: 'Registrar venda ou doação', icon: 'pi pi-shopping-bag', to: '/roupas' },
  auth.hasModulo('social') && { modulo: 'social', label: 'Buscar pessoa', icon: 'pi pi-search', to: '/social/pessoas' },
  auth.hasModulo('social') && { modulo: 'social', label: 'Crianças', icon: 'pi pi-face-smile', to: '/social/criancas' },
  (auth.hasModulo('oficinas') || auth.hasModulo('social')) && { modulo: 'oficinas', label: 'Fazer chamada', icon: 'pi pi-check-square', to: '/oficinas/chamada' },
  auth.hasModulo('financeiro') && { modulo: 'financeiro', label: 'Novo lançamento', icon: 'pi pi-plus-circle', to: '/financeiro/lancar' },
].filter(Boolean))

const numeros = ref([])
const semChamada = ref([])

async function carregarNumeros() {
  const hoje = new Date()
  const doMes = (iso) => {
    const d = parseLocalDate(iso)
    return d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear()
  }
  const tarefas = []

  if (auth.hasModulo('roupas')) {
    tarefas.push(roupasApi.list().then(({ data }) => {
      const mes = data.filter((m) => doMes(m.data_movimentacao))
      return [
        { modulo: 'roupas', label: 'Vendas no mês', valor: mes.filter((m) => m.tipo === 'venda').length, to: '/roupas' },
        { modulo: 'roupas', label: 'Doações no mês', valor: mes.filter((m) => m.tipo === 'doacao').length, to: '/roupas' },
      ]
    }))
  }
  if (auth.hasModulo('social')) {
    tarefas.push(Promise.all([pessoasApi.list(), criancasApi.list()]).then(([pessoas, criancas]) => [
      { modulo: 'social', label: 'Pessoas cadastradas', valor: pessoas.data.length, to: '/social/pessoas' },
      { modulo: 'social', label: 'Crianças cadastradas', valor: criancas.data.length, to: '/social/criancas' },
    ]))
  }
  if (auth.hasModulo('social') || auth.hasModulo('oficinas')) {
    tarefas.push(oficinasApi.semChamadaHoje().then(({ data }) => {
      semChamada.value = data
      return []
    }))
  }

  const resultados = await Promise.allSettled(tarefas)
  numeros.value = resultados.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
}

onMounted(carregarNumeros)
</script>

<template>
  <div class="inicio-page">
    <h2 class="saudacao">{{ saudacao }}{{ primeiroNome ? `, ${primeiroNome}` : '' }}!</h2>

    <section v-if="semChamada.length" class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-exclamation-circle" /> Oficinas sem chamada hoje</h3>
      <div class="grade">
        <ListItemCard
          v-for="o in semChamada"
          :key="o.id"
          clickable
          icon="pi pi-check-square"
          :accent-color="modulosConfig.oficinas.cor"
          @click="router.push({ path: '/oficinas/chamada', query: { oficina: o.id } })"
        >
          <template #title>{{ o.nome }}</template>
          <template v-if="o.dias_horario" #subtitle>{{ o.dias_horario }}</template>
        </ListItemCard>
      </div>
    </section>

    <section v-if="numeros.length" class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-chart-bar" /> Resumo</h3>
      <div class="numeros">
        <button
          v-for="n in numeros"
          :key="n.label"
          type="button"
          class="numero"
          :style="{ '--cor': modulosConfig[n.modulo]?.cor }"
          @click="router.push(n.to)"
        >
          <span class="numero-valor">{{ n.valor }}</span>
          <span class="numero-label">{{ n.label }}</span>
        </button>
      </div>
    </section>

    <section v-if="atalhos.length" class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-bolt" /> Atalhos</h3>
      <div class="grade">
        <ListItemCard
          v-for="a in atalhos"
          :key="a.to"
          clickable
          :icon="a.icon"
          :accent-color="modulosConfig[a.modulo]?.cor"
          @click="router.push(a.to)"
        >
          <template #title>{{ a.label }}</template>
        </ListItemCard>
      </div>
    </section>

    <section class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-star" /> Favoritos</h3>
      <p v-if="favoritos.length === 0" class="vazio">
        Clique na estrela ao lado de um item do menu para ele aparecer aqui.
      </p>
      <div v-else class="grade">
        <ListItemCard
          v-for="fav in favoritos"
          :key="fav.to"
          clickable
          :icon="fav.icon"
          :accent-color="modulosConfig[fav.modulo]?.cor"
          @click="router.push(fav.to)"
        >
          <template #title>{{ fav.label }}</template>
        </ListItemCard>
      </div>
    </section>
  </div>
</template>

<style scoped>
.inicio-page {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.saudacao {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
}

.bloco-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--p-text-muted-color);
  margin: 0 0 12px;
}

.grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.numeros {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 14px;
}

.numero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 16px;
  border: 1px solid var(--p-content-border-color);
  border-top: 4px solid var(--cor, var(--brand));
  border-radius: 12px;
  background: var(--p-content-background);
  color: var(--p-text-color);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.numero:hover {
  background: var(--p-content-hover-background);
}

.numero-valor {
  font-size: 28px;
  font-weight: 800;
  color: var(--cor, var(--brand));
}

.numero-label {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.vazio {
  color: var(--p-text-muted-color);
  margin: 0;
}
</style>
