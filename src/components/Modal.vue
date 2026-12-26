<template>
  <Teleport to="body">
    <div v-if="isOpen" :class="styles.modalOverlay" @click="$emit('close')" data-testid="modal-overlay">
      <div :class="styles.modalContent" @click.stop>
        <slot />
        <button @click="$emit('close')" :class="styles.modalClose" data-testid="modal-close">
          <svg :class="styles.closeIcon" width="22" height="24">
            <use href="../assets/sprite.svg#close" />
          </svg>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue';
import styles from './Modal.module.css';

const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ (e: 'close'): void }>();

watch(() => props.isOpen, (open) => {
  if (open) {
    window.addEventListener('keydown', handleEscape);
  } else {
    window.removeEventListener('keydown', handleEscape);
  }
});

const handleEscape = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close');
};

onUnmounted(() => {
  window.removeEventListener('keydown', handleEscape);
});
</script>