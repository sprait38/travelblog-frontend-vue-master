<template>
  <span :class="styles.charCounter">{{ current }} / {{ max }}</span>
</template>

<script setup lang="ts">
import styles from './CharCounter.module.css';

defineProps<{ current: number; max: number }>();
</script>