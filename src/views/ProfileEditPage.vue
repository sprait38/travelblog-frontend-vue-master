<template>
  <div :class="styles.profilePage">
    <div :class="styles.profileEdit">
      <form @submit.prevent="onSubmit" enctype="multipart/form-data">
        <div :class="styles.profileEditContainer">
          <!-- Колонка с аватаром -->
          <div :class="styles.profileAvatarColumn">
            <div :class="styles.profileAvatarContainer">
              <img v-if="preview" :src="preview" alt="preview" :class="styles.profileAvatar" />
              <div v-else-if="user.photo" :class="styles.profileAvatarPlaceholder">
                <img :src="getFullImageUrl(user.photo)" alt="avatar" :class="styles.profileAvatar" />
              </div>
              <div v-else :class="styles.profileAvatarPlaceholder">
                {{ user.full_name ? user.full_name.charAt(0).toUpperCase() : '?' }}
              </div>
            </div>

            <input
              type="file"
              accept="image/jpeg,image/png"
              ref="fileInput"
              @change="handleFileChange"
              style="display: none"
            />

            <div :class="styles.changePhotoButton" @click="fileInput.click()">
              <svg :class="styles.fotoIcon" width="32" height="32"><use href="../assets/sprite.svg#foto" /></svg>
              <span>Изменить фото</span>
            </div>
          </div>

          <!-- Колонка с формой -->
          <div :class="styles.profileInfoColumn">
            <!-- Основные поля -->
            <div :class="styles.formGroup">
              <label><span :class="styles.requiredStar">*</span> ФИО</label>
              <input v-model="form.full_name" @input="clearError('full_name')" />
              <span v-if="errors.full_name" :class="styles.fieldError">{{ errors.full_name }}</span>
            </div>

            <div :class="styles.formGroup">
              <label>Город</label>
              <input v-model="form.city" />
            </div>

            <div :class="styles.formGroup">
              <label>О себе</label>
              <textarea v-model="form.bio" />
            </div>

            <!-- Блок смены пароля -->
            <div v-if="passwordError" :class="styles.errorMessage">{{ passwordError }}</div>
            <div :class="styles.passwordSection">
              <h3>Смена пароля</h3>
              <div :class="styles.formRow">
                <div :class="styles.formGroup">
                  <label>Новый пароль</label>
                  <input
                    type="password"
                    v-model="form.password"
                    @input="clearPasswordError"
                    placeholder="Новый пароль"
                  />
                  <span v-if="errors.password" :class="styles.fieldError">{{ errors.password }}</span>
                </div>
                <div :class="styles.formGroup">
                  <label>Подтверждение нового пароля</label>
                  <input
                    type="password"
                    v-model="form.password_confirmation"
                    @input="clearPasswordError"
                    placeholder="Повторите новый пароль"
                  />
                  <span v-if="errors.password_confirmation" :class="styles.fieldError">{{ errors.password_confirmation }}</span>
                </div>
              </div>
            </div>

            <!-- Общая ошибка профиля -->
            <div v-if="profileError" :class="styles.errorMessage">{{ profileError }}</div>

            <!-- Кнопки -->
            <div :class="styles.formActions">
              <button type="button" @click="router.back()" :class="styles.btnSecondary">Назад</button>
              <button type="submit" :disabled="isSubmitting" :class="styles.btnPrimary">
                {{ isSubmitting ? 'Сохранение...' : 'Сохранить' }}
              </button>
            </div>
          </div>
        </div>
      </form>

      <!-- Модалка успеха -->
      <Modal :isOpen="showSuccessModal" @close="showSuccessModal = false">
        <p>Профиль успешно обновлён</p>
      </Modal>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth';
import { updateProfile, changePassword } from '../api/modules/users';
import { getFullImageUrl } from '../utils/image';
import Modal from '../components/Modal.vue';
import styles from './ProfileEditPage.module.css';

const authStore = useAuthStore();
const { user } = storeToRefs(authStore);
const router = useRouter();

const fileInput = ref(null);
const selectedFile = ref(null);
const preview = ref(null);
const isSubmitting = ref(false);
const passwordError = ref('');
const profileError = ref('');
const showSuccessModal = ref(false);

// Форма: добавлено current_password
const form = reactive({
  full_name: '',
  city: '',
  bio: '',
  password: '',
  password_confirmation: '',
});

const errors = reactive({
  full_name: '',
  password: '',
  password_confirmation: '',
});

onMounted(() => {
  if (user.value) {
    form.full_name = user.value.full_name || '';
    form.city = user.value.city || '';
    form.bio = user.value.bio || '';
    preview.value = user.value.photo ? getFullImageUrl(user.value.photo) : null;
  }
});

const clearError = (field) => {
  errors[field] = '';
  profileError.value = '';
};

const clearPasswordError = () => {
  passwordError.value = '';
  errors.password = '';
  errors.password_confirmation = '';
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile.value = file;
    preview.value = URL.createObjectURL(file);
  } else {
    selectedFile.value = null;
    preview.value = user.value?.photo ? getFullImageUrl(user.value.photo) : null;
  }
};

const validateProfile = () => {
  let valid = true;
  if (!form.full_name) {
    errors.full_name = 'Обязательное поле';
    valid = false;
  }
  return valid;
};

const validatePassword = () => {
  const { password, password_confirmation } = form;
  // Если поля пароля не заполнены — пропускаем (не меняем пароль)
  if (!password && !password_confirmation) {
    return true;
  }
  
  if (!password) {
    errors.password = 'Введите новый пароль';
    return false;
  }
  if (password.length < 6) {
    errors.password = 'Пароль должен быть не менее 6 символов';
    return false;
  }
  if (!password_confirmation) {
    errors.password_confirmation = 'Подтвердите новый пароль';
    return false;
  }
  if (password !== password_confirmation) {
    errors.password_confirmation = 'Пароли не совпадают';
    return false;
  }
  return true;
};

const onSubmit = async () => {
  if (!validateProfile()) return;
  if (!validatePassword()) return;

  isSubmitting.value = true;
  passwordError.value = '';
  profileError.value = '';

  // Смена пароля (если заполнены соответствующие поля)
  if (form.password || form.password_confirmation) {
    try {
      await changePassword({
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      // После успешной смены пароля можно очистить поля
      form.password = '';
      form.password_confirmation = '';
    } catch (err) {
      passwordError.value = err.response?.data?.message || 'Ошибка при смене пароля';
      isSubmitting.value = false;
      return;
    }
  }

  // Обновление профиля
  const formData = new FormData();
  formData.append('full_name', form.full_name);
  if (form.city) formData.append('city', form.city);
  if (form.bio) formData.append('bio', form.bio);
  if (selectedFile.value) formData.append('photo', selectedFile.value);

  try {
    const response = await updateProfile(formData);
    // Предполагаем, что API возвращает обновлённые данные пользователя
    authStore.updateUser(response.data);
    showSuccessModal.value = true;
  } catch (err) {
    profileError.value = err.response?.data?.message || 'Ошибка при сохранении профиля';
  } finally {
    isSubmitting.value = false;
  }
};
</script>