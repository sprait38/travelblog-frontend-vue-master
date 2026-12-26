<template>
  <div :class="styles.profilePage">
    <div :class="styles.profileView">
      <div :class="styles.profileViewContainer">
        <div :class="styles.profileAvatarColumn">
          <div :class="styles.profileAvatarContainer">
            <img v-if="user.photo" :src="getFullImageUrl(user.photo)" alt="аватар" :class="styles.profileAvatar" />
            <div v-else :class="styles.profileAvatarPlaceholder">
              {{ user.full_name ? user.full_name.charAt(0).toUpperCase() : '?' }}
            </div>
          </div>
          <router-link to="/profile/edit" :class="styles.changePhotoLink">
            <svg :class="styles.fotoIcon" width="32" height="32">
              <use href="../assets/sprite.svg#foto" />
            </svg>
            Изменить фото
          </router-link>
        </div>

        <div :class="styles.profileInfoColumn">
          <div :class="styles.profileHeader">
            <h2>{{ user.full_name || 'Без имени' }}</h2>
            <router-link to="/profile/edit" :class="styles.editIconBtn" aria-label="Редактировать профиль">
              <svg :class="styles.editIcon" width="32" height="32">
                <use href="../assets/sprite.svg#edit" />
              </svg>
            </router-link>
          </div>
          <p v-if="user.city"><strong>Город:</strong> {{ user.city }}</p>
          <p v-if="user.bio"><strong>О себе:</strong> {{ user.bio }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getFullImageUrl } from '../utils/image';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth';
import styles from './ProfilePage.module.css';

const authStore = useAuthStore();
const { user } = storeToRefs(authStore);
</script>