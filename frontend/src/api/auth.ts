import api from './axios';
import type { User } from '@/types';

export const authApi = {
  async login(email: string, password: string) {
    const { data } = await api.post<{ user: User; token: string }>('/login', { email, password });
    return data;
  },

  async register(userData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    phone?: string;
    role?: string;
  }) {
    const { data } = await api.post<{ user: User; token: string }>('/register', userData);
    return data;
  },

  async logout() {
    const { data } = await api.post('/logout');
    return data;
  },

  async getUser() {
    const { data } = await api.get<{ user: User }>('/user');
    return data.user;
  },

  async updateProfile(userData: Partial<User>) {
    const { data } = await api.patch<{ user: User }>('/profile', userData);
    return data.user;
  },

  async updatePassword(currentPassword: string, password: string, passwordConfirmation: string) {
    await api.patch('/password', {
      current_password: currentPassword,
      password,
      password_confirmation: passwordConfirmation,
    });
  },

  async forgotPassword(email: string) {
    await api.post('/forgot-password', { email });
  },

  async resetPassword(token: string, password: string, passwordConfirmation: string) {
    await api.post('/reset-password', {
      token,
      password,
      password_confirmation: passwordConfirmation,
    });
  },
};