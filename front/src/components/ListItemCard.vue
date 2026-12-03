<script setup>
defineProps({
  icon: { type: String, default: undefined },
  initials: { type: String, default: undefined },
  accentColor: { type: String, default: 'var(--brand)' },
  clickable: { type: Boolean, default: false },
})
defineEmits(['click'])
</script>

<template>
  <component
    :is="clickable ? 'button' : 'div'"
    class="list-item-card"
    :class="{ clickable }"
    :style="{ '--accent-color': accentColor }"
    @click="clickable && $emit('click')"
  >
    <div v-if="icon || initials || $slots.avatar" class="list-item-avatar">
      <slot name="avatar">
        <i v-if="icon" :class="icon" />
        <span v-else-if="initials">{{ initials }}</span>
      </slot>
    </div>

    <div class="list-item-body">
      <div class="list-item-title"><slot name="title" /></div>
      <div v-if="$slots.subtitle" class="list-item-subtitle"><slot name="subtitle" /></div>
      <div v-if="$slots.footer" class="list-item-footer"><slot name="footer" /></div>
    </div>

    <div v-if="$slots.actions" class="list-item-actions" @click.stop>
      <slot name="actions" />
    </div>
    <i v-else-if="clickable" class="pi pi-chevron-right list-item-chevron" />
  </component>
</template>

<style scoped>
.list-item-card {
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent-color);
  border-radius: 10px;
  background: var(--surface);
  text-align: left;
}

.list-item-card.clickable {
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.list-item-card.clickable:hover {
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
}

.list-item-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--accent-color) 12%, transparent);
  color: var(--accent-color);
  font-size: 13px;
  font-weight: 700;
}

.list-item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.list-item-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-h);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-item-subtitle {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.list-item-footer {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.list-item-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.list-item-chevron {
  font-size: 13px;
  color: var(--p-text-muted-color);
  flex-shrink: 0;
}
</style>
