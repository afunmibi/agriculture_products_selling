import api from './axios';

export interface PublicSettings {
  shop_name?: string;
  tagline?: string;
  delivery_fee?: string;
  free_delivery_threshold?: string;
  whatsapp?: string;
  email?: string;
  phone?: string;
}

export const settingsApi = {
  async getPublicSettings() {
    const { data } = await api.get<PublicSettings>('/settings/public');
    return data;
  },
};
