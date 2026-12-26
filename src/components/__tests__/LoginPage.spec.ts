import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia, type Pinia } from 'pinia';
import { useAuthStore } from '../../stores/auth';
import LoginPage from '../../views/LoginPage.vue';

vi.mock('./LoginPage.module.css', () => ({
  default: {
    authPage: 'authPage',
    errorMessage: 'errorMessage',
    formGroup: 'formGroup',
    requiredStar: 'requiredStar',
    inputError: 'inputError',
    fieldError: 'fieldError',
    formActions: 'formActions',
  },
}));

vi.mock('../index.css', () => ({}));

describe('LoginPage', () => {
  let wrapper: VueWrapper<any>;
  let router: Router;
  let authStore: ReturnType<typeof useAuthStore>;
  let pinia: Pinia;

  beforeEach(async () => {
    pinia = createPinia();
    setActivePinia(pinia);

    authStore = useAuthStore();
    vi.spyOn(authStore, 'login').mockResolvedValue({ id: 1, email: 'test@example.com' });

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: 'Home' } },
        { path: '/login', component: LoginPage },
        { path: '/register', component: { template: 'Register' } },
      ],
    });
    await router.push('/login');
    await router.isReady();

    wrapper = mount(LoginPage, {
      global: {
        plugins: [pinia, router],
      },
    });
  });

  it('renders the login form', () => {
    expect(wrapper.find('h2').text()).toBe('Вход в профиль');
    expect(wrapper.find('input[type="email"]').exists()).toBe(true);
    expect(wrapper.find('input[type="password"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').text()).toBe('Войти');
    expect(wrapper.find('.btn-link').text()).toBe('Зарегистрироваться');
  });

  it('shows validation errors when fields are empty and form is submitted', async () => {

    await wrapper.vm.onSubmit();
    await flushPromises();

    expect(wrapper.vm.errors.email).toBe('Email обязателен');
    expect(wrapper.vm.errors.password).toBe('Пароль обязателен');
  });

  it('shows validation error for invalid email', async () => {
    const emailInput = wrapper.find('input[type="email"]');
    await emailInput.setValue('invalid-email');
    await flushPromises();

    await wrapper.vm.onSubmit();
    await flushPromises();

    expect(wrapper.vm.errors.email).toBe('Некорректный email');
  });

  it('calls authStore.login with correct credentials on valid submit', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    await wrapper.find('input[type="email"]').setValue(email);
    await wrapper.find('input[type="password"]').setValue(password);
    await flushPromises();

    await wrapper.vm.onSubmit();
    await flushPromises();

    expect(authStore.login).toHaveBeenCalledWith(email, password);
  });

  it('redirects to home page after successful login', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    await wrapper.find('input[type="email"]').setValue(email);
    await wrapper.find('input[type="password"]').setValue(password);
    await flushPromises();

    await wrapper.vm.onSubmit();
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/');
  });

  it('displays API error message when login fails', async () => {
    // Override the login mock to reject
    vi.spyOn(authStore, 'login').mockRejectedValue(new Error('Login failed'));

    const email = 'test@example.com';
    const password = 'password123';

    await wrapper.find('input[type="email"]').setValue(email);
    await wrapper.find('input[type="password"]').setValue(password);
    await flushPromises();

    await wrapper.vm.onSubmit();
    await flushPromises();

    // Check the apiError ref directly
    expect(wrapper.vm.apiError).toBe('Неправильный логин или пароль');
  });
});