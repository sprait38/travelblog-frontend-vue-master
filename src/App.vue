<template>
  <Header />
  <main class="container">
    <router-view />
  </main>
</template>

<script setup lang="ts">
import Header from './components/Header.vue';
</script>
