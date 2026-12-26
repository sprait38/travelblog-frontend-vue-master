<template>
  <header :class="[styles.header, isAuthPage ? styles.headerAuth : '']">
    <div :class="[styles.headerContainer, 'container']">
      <div :class="styles.logo">
        <router-link :to="user ? '/authorized' : '/'">
          <svg class="logo-icon" width="183" height="41">
            <use href="../assets/sprite.svg#logo" />
          </svg>
        </router-link>
      </div>
      <div :class="styles.headerSlogan">{{ slogan }}</div>

      <div v-if="user" :class="styles.userMenu" ref="menuRef">
        <div :class="styles.userMenuTrigger" @click="toggleMenu">
          <img v-if="user.photo" :src="getFullImageUrl(user.photo)" alt="аватар" :class="styles.avatar" />
          <div v-else :class="styles.avatarPlaceholder">
            {{ user.full_name ? user.full_name.charAt(0).toUpperCase() : '?' }}
          </div>
          <span :class="styles.userName">{{ user.full_name || 'Пользователь' }}</span>
          <span :class="[styles.arrow, isMenuOpen ? styles.arrowOpen : '']">▼</span>
        </div>
        <div v-if="isMenuOpen" :class="styles.userDropdown">
          <router-link to="/profile" :class="styles.dropdownItem" @click="isMenuOpen = false">Профиль</router-link>
          <button @click="handleLogout" :class="styles.dropdownItem">Выйти</button>
        </div>
      </div>
      <router-link v-else to="/login" :class="styles.headerLogout">Войти</router-link>
    </div>
  </header>
</template>

<script setup lang="ts">
import { getFullImageUrl } from '../utils/image';
import { computed, ref, onMounted, onUnmounted } from 'vue';
import type { User } from '@/types';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import styles from './Header.module.css';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const user = computed<User | null>(() => authStore.user);
const isMenuOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);

const authLikePaths = ['/login', '/register', '/profile', '/profile/edit', '/create-post'];
const isAuthPage = computed(() => authLikePaths.includes(route.path) || route.path.startsWith('/posts/'));

const slogan = computed(() =>
  isAuthPage.value
    ? 'Истории ваших путешествий'
    : 'Там, где мир начинается с путешествий'
);

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
};

const handleLogout = async () => {
  await authStore.logout();
  router.push('/');
};

const handleClickOutside = (event: MouseEvent) => {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    isMenuOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});
onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});
</script>