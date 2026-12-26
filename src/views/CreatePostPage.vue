<template>
  <div :class="styles.createPostPage">
    <h2>Добавление истории о путешествии</h2>
    <form @submit="onSubmit" enctype="multipart/form-data">
      <div :class="styles.formGroup">
        <div :class="styles.fileUploadWrapper">
          <label for="file-upload" :class="styles.customFileInput">
            <svg width="14" height="14">
              <use href="../assets/sprite.svg#upload" />
            </svg>
            <span :class="styles.fileName">{{ selectedFile ? selectedFile.name : 'Загрузите ваше фото' }}</span>
          </label>
          <input id="file-upload" type="file" accept="image/jpeg,image/png" ref="fileInput" @change="handleFileChange"
            style="display: none" />
        </div>
        <img v-if="preview" :src="preview" alt="preview" />
        <span v-if="errors.photo" :class="styles.fieldError">{{ errors.photo }}</span>
      </div>

      <div :class="styles.formGroup">
        <label>Заголовок</label>
        <input v-model="title" placeholder="Заголовок" v-bind="titleAttrs" />
        <span v-if="errors.title" :class="styles.fieldError">{{ errors.title }}</span>
      </div>

      <div :class="styles.formRow">
        <div :class="styles.formGroup">
          <label>Страна</label>
          <input v-model="country" placeholder="Страна" v-bind="countryAttrs" />
          <span v-if="errors.country" :class="styles.fieldError">{{ errors.country }}</span>
        </div>
        <div :class="styles.formGroup">
          <label>Город</label>
          <input v-model="city" placeholder="Город" v-bind="cityAttrs" />
          <span v-if="errors.city" :class="styles.fieldError">{{ errors.city }}</span>
        </div>
      </div>

      <div :class="styles.formGroup">
        <label>Описание</label>
        <textarea v-model="description" placeholder="Добавьте описание вашей истории"
          v-bind="descriptionAttrs"></textarea>
        <CharCounter :current="description?.length || 0" :max="maxDescLength" />
        <span v-if="errors.description" :class="styles.fieldError">{{ errors.description }}</span>
      </div>

      <div :class="styles.formActions">
        <button type="button" @click="router.back()" :class="styles.btnSecondary">
          <svg width="16" height="16">
            <use href="../assets/sprite.svg#up-outline" />
          </svg>
          Назад
        </button>
        <button type="submit" :class="styles.btnPrimary" :disabled="isSubmitting">Сохранить</button>
      </div>
    </form>

    <Modal :isOpen="showSuccessModal" @close="closeSuccessModal">
      <p>Ваша история успешно добавлена</p>
    </Modal>
    <Modal :isOpen="showErrorModal" @close="showErrorModal = false">
      <p>{{ errorMessage }}</p>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { createPost } from '../api/modules/posts';
import CharCounter from '../components/CharCounter.vue';
import Modal from '../components/Modal.vue';
import { useForm } from 'vee-validate';
import * as yup from 'yup';
import styles from './CreatePostPage.module.css';

const router = useRouter();
const fileInput = ref<HTMLInputElement | null>(null);
void fileInput;
const selectedFile = ref<File | null>(null);
const preview = ref<string | null>(null);
const isSubmitting = ref(false);
const showSuccessModal = ref(false);
const showErrorModal = ref(false);
const errorMessage = ref('');
const maxDescLength = 2000;

const schema = yup.object({
  title: yup.string().required('Заголовок обязателен').max(255, 'Заголовок слишком длинный'),
  description: yup.string().required('Описание обязательно'),
  country: yup.string().required('Страна обязательна'),
  city: yup.string().required('Город обязателен'),
  photo: yup.mixed().required('Выберите фото').test('fileType', 'Допустимы только JPEG/PNG', (value) => {
    return value && value instanceof File && ['image/jpeg', 'image/png'].includes(value.type);
  }),
});

const { defineField, errors, handleSubmit, setFieldValue } = useForm({
  validationSchema: schema,
  // FIX: Provide initial values to avoid undefined in template
  initialValues: {
    title: '',
    description: '',
    country: '',
    city: '',
    photo: null as File | null,
  },
});

const [title, titleAttrs] = defineField('title');
const [description, descriptionAttrs] = defineField('description');
const [country, countryAttrs] = defineField('country');
const [city, cityAttrs] = defineField('city');

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    selectedFile.value = file;
    preview.value = URL.createObjectURL(file);
    setFieldValue('photo', file);
  } else {
    selectedFile.value = null;
    preview.value = null;
    setFieldValue('photo', null);
  }
};

const onSubmit = handleSubmit(async (values) => {
  isSubmitting.value = true;
  const formData = new FormData();
  formData.append('title', values.title);
  formData.append('description', values.description);
  formData.append('country', values.country);
  formData.append('city', values.city);
  if (selectedFile.value) formData.append('photo', selectedFile.value);

  try {
    await createPost(formData);
    showSuccessModal.value = true;
  } catch (err: any) {
    if (err.response?.status === 403) {
      errorMessage.value = 'Для создания поста необходимо подтвердить email. Проверьте вашу почту.';
      showErrorModal.value = true;
    } else {
      alert('Ошибка при создании поста');
    }
  } finally {
    isSubmitting.value = false;
  }
});

const closeSuccessModal = () => {
  showSuccessModal.value = false;
  router.push('/');
};
</script>