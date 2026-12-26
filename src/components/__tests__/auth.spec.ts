import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '../../stores/auth';
import { apiClient } from '../../api/client';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../api/client.ts', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with loading true and user null', () => {
    const store = useAuthStore();
    vi.spyOn(store, 'fetchUser').mockResolvedValue();
  });

  it('fetchUser sets user when token exists', async () => {
    const mockUser = { id: 1, email: 'test@test.com' };
    const store = useAuthStore();
    localStorage.setItem('token', 'fake-token');
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockUser });

    await store.fetchUser();

    expect(store.user).toEqual(mockUser);
    expect(store.loading).toBe(false);
  });

  it('fetchUser does nothing when no token', async () => {
    const store = useAuthStore();
    await store.fetchUser();

    expect(apiClient.get).not.toHaveBeenCalled();
    expect(store.user).toBeNull();
    expect(store.loading).toBe(false);
  });

  it('login stores token and user', async () => {
    const mockResponse = {
      data: {
        token: 'new-token',
        user: { id: 1, email: 'test@test.com' },
      },
    };
    vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

    const store = useAuthStore();
    await store.login('test@test.com', 'password');

    expect(localStorage.getItem('token')).toBe('new-token');
    expect(store.user).toEqual(mockResponse.data.user);
  });

  it('logout removes token and user', async () => {
    const store = useAuthStore();
    localStorage.setItem('token', 'fake-token');
    store.user = { id: 1 } as any;

    vi.mocked(apiClient.get).mockResolvedValueOnce({});

    await store.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(store.user).toBeNull();
    expect(apiClient.get).toHaveBeenCalledWith('/api/logout');
  });

  it('updateUser merges data', () => {
    const store = useAuthStore();
    store.user = { id: 1, full_name: 'Old Name' } as any;
    store.updateUser({ full_name: 'New Name', city: 'New City' });
    expect(store.user).toEqual({ id: 1, full_name: 'New Name', city: 'New City' });
  });
});