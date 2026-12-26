<template>
  <div :class="styles.authPage">
    <h2>Вход в профиль</h2>
    <div v-if="apiError" :class="styles.errorMessage">{{ apiError }}</div>
    <form @submit.prevent="onSubmit">
      <div :class="styles.formGroup">
        <label><span :class="styles.requiredStar">*</span> Email</label>
        <input v-model="email" type="email" :class="{ [styles.inputError]: errors.email }" placeholder="Email"
          v-bind="emailAttrs" />
        <span v-if="errors.email" :class="styles.fieldError">{{ errors.email }}</span>
      </div>

      <div :class="styles.formGroup">
        <label><span :class="styles.requiredStar">*</span> Пароль</label>
        <input v-model="password" type="password" :class="{ [styles.inputError]: errors.password }" placeholder="Пароль"
          v-bind="passwordAttrs" />
        <span v-if="errors.password" :class="styles.fieldError">{{ errors.password }}</span>
      </div>

      <div :class="styles.formActions">
        <router-link to="/register" class="btn-link">Зарегистрироваться</router-link>
        <button type="submit" class="btn-primary">Войти</button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useForm } from 'vee-validate';
import * as yup from 'yup';
import '../index.css';
import styles from './LoginPage.module.css';

const authStore = useAuthStore();
const router = useRouter();
const apiError = ref('');

const schema = yup.object({
  email: yup.string().required('Email обязателен').email('Некорректный email'),
  password: yup.string().required('Пароль обязателен'),
});

const { defineField, errors, handleSubmit } = useForm({
  validationSchema: schema,
  validateOnBlur: true,
});

const [email, emailAttrs] = defineField('email');
const [password, passwordAttrs] = defineField('password');

const onSubmit = handleSubmit(async (values) => {
  try {
    await authStore.login(values.email, values.password);
    router.push('/');
  } catch (err) {
    apiError.value = 'Неправильный логин или пароль';
  }
});
</script>