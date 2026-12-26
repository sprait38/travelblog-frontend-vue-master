<template>
  <div :class="styles.authPage">
    <h2>Регистрация</h2>
    <div v-if="apiError" :class="styles.errorMessage">{{ apiError }}</div>
    <form @submit.prevent="onSubmit">
      <div :class="styles.formGroup">
        <label><span :class="styles.requiredStar">*</span> Email</label>
        <input v-model="email" type="email" :class="{ [styles.inputError]: errors.email }" placeholder="Email"
          v-bind="emailAttrs" />
        <span v-if="errors.email" :class="styles.fieldError">{{ errors.email }}</span>
      </div>

      <div :class="styles.formRow">
        <div :class="styles.formGroup">
          <label><span :class="styles.requiredStar">*</span> Пароль</label>
          <input v-model="password" type="password" :class="{ [styles.inputError]: errors.password }"
            placeholder="Пароль" v-bind="passwordAttrs" />
          <span v-if="errors.password" :class="styles.fieldError">{{ errors.password }}</span>
        </div>
        <div :class="styles.formGroup">
          <label><span :class="styles.requiredStar">*</span> Повторите пароль</label>
          <input v-model="password_confirmation" type="password"
            :class="{ [styles.inputError]: errors.password_confirmation }" placeholder="Повторите пароль"
            v-bind="passwordConfirmationAttrs" />
          <span v-if="errors.password_confirmation" :class="styles.fieldError">{{ errors.password_confirmation }}</span>
        </div>
      </div>

      <button type="submit" class="btn-primary">Зарегистрироваться</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useForm } from 'vee-validate';
import * as yup from 'yup';
import styles from './RegisterPage.module.css';

const authStore = useAuthStore();
const router = useRouter();
const apiError = ref('');

const schema = yup.object({
  email: yup.string().required('Email обязателен').email('Некорректный email'),
  password: yup.string().required('Пароль обязателен').min(6, 'Пароль должен быть не менее 6 символов'),
  password_confirmation: yup.string()
    .required('Подтвердите пароль')
    .oneOf([yup.ref('password')], 'Пароли не совпадают'),
});

const { defineField, errors, handleSubmit } = useForm({
  validationSchema: schema,
});

const [email, emailAttrs] = defineField('email');
const [password, passwordAttrs] = defineField('password');
const [password_confirmation, passwordConfirmationAttrs] = defineField('password_confirmation');

const onSubmit = handleSubmit(async (values) => {
  try {
    await authStore.register(values);
    router.push('/');
  } catch (err) {
    if (err.response?.data?.errors) {
      const backendErrors = err.response.data.errors;
      if (backendErrors.email) errors.email = backendErrors.email[0];
      if (backendErrors.password) errors.password = backendErrors.password[0];
    } else if (err.response?.data?.message?.includes('email')) {
      errors.email = 'Аккаунт с данным email уже существует';
    } else {
      apiError.value = 'Ошибка регистрации';
    }
  }
});
</script>