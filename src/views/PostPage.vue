<template>
  <div :class="styles.post">
    <div v-if="isLoading">Загрузка...</div>
    <div v-else-if="error">Ошибка</div>
    <template v-else>
      <article :class="styles.post__full">
        <img v-if="post.photo" :src="getFullImageUrl(post.photo)" :alt="post.title" :class="styles.post__photo" />
        <div :class="styles.post__content">
          <h2 :class="styles.post__title">{{ post.title }}</h2>
          <p :class="styles.post__description">{{ post.description }}</p>
          <p :class="styles.post__location">{{ post.country }}, {{ post.city }}</p>
          <div :class="styles.post__author">
            <h3>Об авторе</h3>
            <p>{{ post.userInfo?.full_name }}</p>
            <p>{{ post.userInfo?.city }}</p>
            <p>{{ post.userInfo?.bio }}</p>
          </div>
        </div>
      </article>

      <section :class="styles.post__comments">
        <div v-for="(comment, idx) in post.comments" :key="idx" :class="styles.comment">
          <strong>{{ comment.author_name }}</strong>
          <span :class="styles.commentDate">{{ new Date(comment.created_at).toLocaleDateString() }}</span>
          <p>{{ comment.comment }}</p>
        </div>
      </section>

      <div :class="styles.post__actions">
        <button @click="router.back()" :class="styles.btnSecondary">
          <svg width="16" height="16">
            <use href="../assets/sprite.svg#up-outline" />
          </svg>
          Назад
        </button>
        <button v-if="user" @click="goToAddComment" :class="styles.addPostBtn">
          Ваше впечатление об этом месте
        </button>
      </div>
    </template>

    <Modal :isOpen="showSuccessModal" @close="showSuccessModal = false">
      <p>Ваш отзыв успешно добавлен</p>
    </Modal>
  </div>
</template>

<script setup>
import { getFullImageUrl } from '../utils/image';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuery } from '@tanstack/vue-query';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth';
import { getPost } from '../api/modules/posts';
import Modal from '../components/Modal.vue';
import styles from './PostPage.module.css';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { user } = storeToRefs(authStore);

const postId = route.params.id;

const { data: post, isLoading, error } = useQuery({
  queryKey: ['post', postId],
  queryFn: () => getPost(postId),
  select: (data) => data.data,
});

const showSuccessModal = ref(false);

if (route.query.commentAdded) {
  showSuccessModal.value = true;
  router.replace({ query: {} });
}

const goToAddComment = () => {
  router.push(`/posts/${postId}/add-comment`);
};
</script>