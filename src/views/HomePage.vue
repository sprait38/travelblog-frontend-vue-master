<template>
  <div :class="styles.homePage">
    <div v-if="isLoading">Загрузка...</div>
    <div v-else-if="error">Ошибка: {{ error.message }}</div>
    <div v-else :class="styles.postsGrid">
      <PostCard v-for="post in posts ?? []" :key="post.id" :post="post" />
    </div>
    <router-link v-if="user" to="/create-post" :class="styles.addPostBtn">Добавить моё путешествие</router-link>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth';
import { getPosts } from '../api/modules/posts';
import PostCard from '../components/PostCard.vue';
import styles from './HomePage.module.css';

const authStore = useAuthStore();
const { user } = storeToRefs(authStore);

const { data: posts, isLoading, error } = useQuery({
  queryKey: ['posts'],
  queryFn: getPosts,
  select: (response) => {
    if (Array.isArray(response.data)) {
      return response.data;
    }
    throw new Error('Invalid response format');
  },
});
</script>