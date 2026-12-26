<template>
  <div :class="styles.notFound">
    <h1>404</h1>
    <p>Страница не найдена</p>
    <router-link to="/">Вернуться на главную</router-link>
  </div>
</template>

<script setup>
import styles from './NotFoundPage.module.css';
</script>