<script setup>
import { useRouter } from 'vue-router'
import { useFavoritos } from '@/composables/useFavoritos'
import { modulosConfig } from '@/config/modulos.js'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'

const router = useRouter()
const { favoritos } = useFavoritos()
</script>

<template>
  <div class="favoritos-page">
    <h1 class="page-title">Meus Favoritos</h1>

    <EmptyState
      v-if="favoritos.length === 0"
      icon="pi pi-star"
      message="Nenhuma tela favoritada ainda. Clique na estrela ao lado de um item do menu para adicioná-lo aqui"
    />

    <div v-else class="favoritos-grid">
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
  </div>
</template>

<style scoped>
.favoritos-page {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-family: var(--font-heading);
  font-size: 28px;
  font-weight: 800;
  text-align: center;
  color: var(--text-h);
  margin-bottom: 28px;
}

.favoritos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}
</style>
