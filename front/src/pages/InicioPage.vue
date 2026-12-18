<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useFavoritos } from '@/composables/useFavoritos'
import { modulosConfig } from '@/config/modulos.js'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { formatDataExtenso } from '@/utils/date'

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
const hoje = formatDataExtenso()

const atalhos = computed(() => [
  auth.hasModulo('roupas') && { modulo: 'roupas', label: 'Registrar venda ou doação', icon: 'pi pi-shopping-bag', to: '/roupas' },
  auth.hasModulo('social') && { modulo: 'social', label: 'Buscar pessoa', icon: 'pi pi-search', to: '/social/pessoas' },
  auth.hasModulo('social') && { modulo: 'social', label: 'Crianças', icon: 'pi pi-face-smile', to: '/social/criancas' },
  (auth.hasModulo('oficinas') || auth.hasModulo('social')) && { modulo: 'oficinas', label: 'Fazer chamada', icon: 'pi pi-check-square', to: '/oficinas/chamada' },
  (auth.hasModulo('eventos') || auth.hasModulo('admin')) && { modulo: 'eventos', label: 'Registrar venda no evento', icon: 'pi pi-ticket', to: '/eventos' },
].filter(Boolean))

const numeros = ref([])

async function carregarNumeros() {
  const tarefas = []

  if (auth.hasModulo('roupas')) {
    tarefas.push(roupasApi.resumoMes().then(({ data }) => [
      { modulo: 'roupas', label: 'Vendas no mês', icon: 'pi pi-shopping-bag', valor: data.vendas, to: '/roupas' },
      { modulo: 'roupas', label: 'Doações no mês', icon: 'pi pi-gift', valor: data.doacoes, to: '/roupas' },
    ]))
  }
  if (auth.hasModulo('social')) {
    tarefas.push(pessoasApi.contagem().then(({ data }) => [
      { modulo: 'social', label: 'Pessoas cadastradas', icon: 'pi pi-users', valor: data.pessoas, to: '/social/pessoas' },
      { modulo: 'social', label: 'Crianças cadastradas', icon: 'pi pi-face-smile', valor: data.criancas, to: '/social/criancas' },
    ]))
  }

  const resultados = await Promise.allSettled(tarefas)
  numeros.value = resultados.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
}

function corDe(modulo) {
  return modulosConfig[modulo]?.cor
}

function formatarNumero(n) {
  return Number(n ?? 0).toLocaleString('pt-BR')
}

onMounted(carregarNumeros)
</script>

<template>
  <div class="inicio-page">
    <header class="hero">
      <div>
        <h2 class="saudacao">{{ saudacao }}{{ primeiroNome ? `, ${primeiroNome}` : '' }}!</h2>
        <p class="hoje"><i class="pi pi-calendar" /> {{ hoje }}</p>
      </div>
    </header>

    <section v-if="numeros.length" class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-chart-bar" /> Resumo</h3>
      <div class="numeros">
        <button
          v-for="n in numeros"
          :key="n.label"
          type="button"
          class="card numero"
          :style="{ '--cor': corDe(n.modulo) }"
          @click="router.push(n.to)"
        >
          <span class="numero-topo">
            <span class="numero-label">{{ n.label }}</span>
            <span class="chip-icone"><i :class="n.icon" /></span>
          </span>
          <span class="numero-valor">{{ formatarNumero(n.valor) }}</span>
        </button>
      </div>
    </section>

    <section v-if="atalhos.length" class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-bolt" /> Atalhos</h3>
      <div class="blocos-grade">
        <button
          v-for="a in atalhos"
          :key="a.to"
          type="button"
          class="card atalho"
          :style="{ '--cor': corDe(a.modulo) }"
          @click="router.push(a.to)"
        >
          <span class="chip-icone grande"><i :class="a.icon" /></span>
          <span class="atalho-texto">
            <strong>{{ a.label }}</strong>
            <small>{{ modulosConfig[a.modulo]?.label }}</small>
          </span>
          <i class="pi pi-chevron-right atalho-seta" />
        </button>
      </div>
    </section>

    <section class="bloco">
      <h3 class="bloco-titulo"><i class="pi pi-star" /> Favoritos</h3>
      <div v-if="favoritos.length === 0" class="vazio">
        <i class="pi pi-star" />
        <span>Clique na estrela ao lado de um item do menu para ele aparecer aqui.</span>
      </div>
      <div v-else class="blocos-grade">
        <button
          v-for="fav in favoritos"
          :key="fav.to"
          type="button"
          class="card atalho"
          :style="{ '--cor': corDe(fav.modulo) }"
          @click="router.push(fav.to)"
        >
          <span class="chip-icone grande"><i :class="fav.icon" /></span>
          <span class="atalho-texto">
            <strong>{{ fav.label }}</strong>
            <small>{{ modulosConfig[fav.modulo]?.label }}</small>
          </span>
          <i class="pi pi-chevron-right atalho-seta" />
        </button>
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

.hero {
  padding: 24px 28px;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--brand) 18%, var(--border));
  background: linear-gradient(120deg, color-mix(in srgb, var(--brand) 14%, var(--surface)), var(--surface) 70%);
}

.saudacao {
  font-size: 26px;
  margin: 0;
}

.hoje {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0 0;
  color: var(--p-text-muted-color);
  font-size: 14px;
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

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  color: var(--p-text-color);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.15s;
}

.card:hover {
  border-color: var(--cor, var(--brand));
  transform: translateY(-1px);
}

.card:focus-visible {
  outline: 2px solid var(--cor, var(--brand));
  outline-offset: 2px;
}

.chip-icone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: var(--cor, var(--brand));
  background: color-mix(in srgb, var(--cor, var(--brand)) 14%, var(--surface));
}

.chip-icone.grande {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  font-size: 18px;
}

.numeros {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.numero {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px;
}

.numero-topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.numero-label {
  font-size: 14px;
  font-weight: 600;
}

.numero-valor {
  font-size: 30px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--cor, var(--brand));
}

.blocos-grade {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.atalho {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
}

.atalho-texto {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.atalho-texto strong {
  font-size: 15px;
  line-height: 1.3;
}

.atalho-texto small {
  font-size: 12px;
  color: var(--p-text-muted-color);
}

.atalho-seta {
  font-size: 12px;
  color: var(--p-text-muted-color);
}

.vazio {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  color: var(--p-text-muted-color);
}

@media (max-width: 640px) {
  .hero {
    padding: 18px;
  }

  .saudacao {
    font-size: 22px;
  }

  .numeros {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .numero {
    padding: 16px;
  }

  .numero-valor {
    font-size: 24px;
  }
}
</style>
