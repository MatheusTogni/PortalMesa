<script setup>
import { useRouter } from 'vue-router'
import { useFavoritos } from '@/composables/useFavoritos'
import { modulosConfig } from '@/config/modulos.js'

const router = useRouter()
const { favoritos } = useFavoritos()
</script>

<template>
  <div class="favoritos-page">
    <h1 class="page-title">Meus Favoritos</h1>
    <p class="page-sub">Telas marcadas com estrela no menu aparecem aqui para acesso rápido</p>

    <div v-if="favoritos.length === 0" class="state-card">
      <i class="pi pi-star" style="font-size: 3rem; opacity: 0.3" />
      <p class="state-title">Nenhuma tela favoritada ainda</p>
      <p class="state-text">Clique na estrela ao lado de um item do menu para adicioná-lo aqui</p>
    </div>

    <div v-else class="favoritos-grid">
      <div
        v-for="fav in favoritos"
        :key="fav.to"
        class="favorito-card"
        :style="{ '--modulo-cor': modulosConfig[fav.modulo]?.cor ?? '#7EB8FF' }"
        @click="router.push(fav.to)"
      >
        <div class="favorito-icon"><i :class="fav.icon" /></div>
        <span class="favorito-label">{{ fav.label }}</span>
        <i class="pi pi-chevron-right nav-chevron" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.favoritos-page {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
}

.page-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
  margin-bottom: 28px;
}

.state-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 48px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.state-title {
  font-size: 18px;
  font-weight: 600;
}

.state-text {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.favoritos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}

.favorito-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.favorito-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.favorito-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--modulo-cor) 15%, transparent);
  color: var(--modulo-cor);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.2rem;
}

.favorito-label {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
}

.nav-chevron {
  font-size: 1.2rem;
  opacity: 0.55;
}
</style>
