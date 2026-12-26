<template>
  <article :class="styles.postCard">
    <img v-if="post.photo" :src="getFullImageUrl(post.photo)" :alt="post.title" :class="styles.postPhoto" />
    <div :class="styles.postArticul">
      <h3 :class="styles.postCardTitle">{{ post.title }}</h3>
      <p :class="styles.postExcerpt">{{ post.excerpt || post.description }}</p>
      <p :class="styles.postLocation">{{ post.country }}, {{ post.city }}</p>
      <router-link :to="`/posts/${post.id}`" :class="styles.readMore">Подробнее</router-link>
    </div>
  </article>
</template>

<script setup lang="ts">
import { getFullImageUrl } from '../utils/image';
import type { Post } from '@/types';
import styles from './PostCard.module.css';

defineProps<{ post: Post }>();
</script>