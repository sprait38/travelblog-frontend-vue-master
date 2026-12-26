<template>
  <div :class="styles.addCommentPage">
    <h2>Добавить отзыв</h2>
    <form @submit.prevent="handleSubmit" :class="styles.commentForm">
      <div :class="styles.formGroup">
        <label for="name"><span :class="styles.requiredStar">*</span>Ваше имя</label>
        <input id="name" v-model="form.name" type="text" placeholder="Ваше имя" :class="[ errors.name ? styles.inputError : '' ]" 
          @input="clearError('name')" />
        <div v-if="errors.name" :class="styles.fieldError">{{ errors.name }}</div>
      </div>
      <div :class="styles.formGroup">
        <label for="comment"><span :class="styles.requiredStar">*</span>Отзыв</label>
        <textarea id="comment" v-model="form.comment" placeholder="Добавьте текст отзыва" rows="5"
          :maxlength="maxLength" :class="[ errors.comment ? styles.inputError : '' ]" @input="clearError('comment')" />
        <div :class="styles.charCounter">{{ form.comment.length }} / {{ maxLength }}</div>
        <div v-if="errors.comment" :class="styles.fieldError">{{ errors.comment }}</div>
      </div>
      <div v-if="apiError" :class="styles.error">{{ apiError }}</div>
      <div :class="styles.formActions">
        <button type="button" @click="router.back()" :class="styles.btnSecondary">
          <svg width="16" height="16">
            <use href="../assets/sprite.svg#up-outline" />
          </svg>
          Назад
        </button>
        <button :class="styles.btnPrimary" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Сохранение...' : 'Сохранить' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { addComment } from '../api/modules/posts';
import styles from './AddCommentPage.module.css';

const route = useRoute();
const router = useRouter();
const postId = route.params.id as string;

interface FormData {
  name: string;
  comment: string;
}

const form = reactive<FormData>({ name: '', comment: '' });
const errors = reactive<Partial<Record<keyof FormData, string>>>({});
const apiError = ref<string>('');
const isSubmitting = ref<boolean>(false);
const maxLength = 600;

const clearError = (field: keyof FormData) => {
  errors[field] = '';
  apiError.value = '';
};

const validate = (): boolean => {
  let valid = true;
  if (!form.name.trim()) {
    errors.name = 'Напишите имя';
    valid = false;
  }
  if (!form.comment.trim()) {
    errors.comment = 'Добавьте текст отзыва';
    valid = false;
  }
  return valid;
};

const handleSubmit = async () => {
  if (!validate()) return;
  isSubmitting.value = true;
  try {
    await addComment(postId, { name: form.name, comment: form.comment });
    router.push(`/posts/${postId}?commentAdded=true`);
  } catch (err) {
    apiError.value = 'Не удалось добавить комментарий. Попробуйте ещё раз.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>