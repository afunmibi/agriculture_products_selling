import api from './axios';
import type { Order, Product } from '@/types';

export interface CreateOrderData {
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_notes?: string;
  payment_method: 'cash_on_delivery' | 'bank_transfer';
}

export const ordersApi = {
  async getOrders() {
    const { data } = await api.get<{ data: Order[] }>('/orders');
    return data.data;
  },

  async getOrder(id: number) {
    const { data } = await api.get<Order>(`/orders/${id}`);
    return data;
  },

  async createOrder(orderData: CreateOrderData) {
    const { data } = await api.post<Order>('/orders', orderData);
    return data;
  },

  async cancelOrder(id: number) {
    const { data } = await api.patch<Order>(`/orders/${id}/cancel`);
    return data;
  },

  async updateOrderStatus(id: number, status: Order['status']) {
    const { data } = await api.patch<Order>(`/dashboard/orders/${id}/status`, { status });
    return data;
  },
};

export interface DashboardStats {
  total_products: number;
  active_listings: number;
  total_orders: number;
  pending_orders: number;
  revenue_this_month: number;
  revenue_change: number;
}

export interface DashboardOrdersResponse {
  data: Order[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export const dashboardApi = {
  async getStats() {
    const { data } = await api.get<DashboardStats>('/dashboard/stats');
    return data;
  },

  async getOrders(params?: { status?: string; page?: number }) {
    const { data } = await api.get<DashboardOrdersResponse>('/dashboard/orders', { params });
    return data;
  },

  async getProducts(params?: { search?: string; status?: string; category_id?: number; page?: number }) {
    const cleanParams = Object.fromEntries(
      Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== '' && v !== null)
    );
    const { data } = await api.get<{ data: Product[]; meta: unknown }>('/dashboard/products', { params: cleanParams });
    return data;
  },

  async getProduct(id: number) {
    const { data } = await api.get<{ data: Product[] }>(`/dashboard/products?id=${id}`);
    return data.data?.[0];
  },

  async createProduct(data: Record<string, string | number | boolean | undefined>) {
    const { data: result } = await api.post<Product>('/dashboard/products', data);
    return result;
  },

  async updateProduct(id: number, data: Record<string, string | number | boolean | undefined>) {
    const { data: result } = await api.put<Product>(`/dashboard/products/${id}`, data);
    return result;
  },

  async deleteProduct(id: number) {
    await api.delete(`/dashboard/products/${id}`);
  },

  async restoreProduct(id: number) {
    const { data } = await api.post<Product>(`/dashboard/products/${id}/restore`);
    return data;
  },

  async toggleProductStatus(id: number) {
    const { data } = await api.patch<Product>(`/dashboard/products/${id}/toggle-status`);
    return data;
  },

  async createCategory(categoryData: { name: string; description?: string; icon?: string; parent_id?: number }) {
    const { data } = await api.post('/dashboard/categories', categoryData);
    return data;
  },

  async updateCategory(id: number, categoryData: { name: string; description?: string; icon?: string; parent_id?: number }) {
    const { data } = await api.put(`/dashboard/categories/${id}`, categoryData);
    return data;
  },

  async deleteCategory(id: number) {
    const { data } = await api.delete(`/dashboard/categories/${id}`);
    return data;
  },

  async getCategories() {
    const { data } = await api.get('/dashboard/categories');
    return data;
  },

  async getSettings() {
    const { data } = await api.get('/dashboard/settings');
    return data;
  },

  async updateSettings(settings: Record<string, string>) {
    const { data } = await api.put('/dashboard/settings', settings);
    return data;
  },
};