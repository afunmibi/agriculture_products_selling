import api from './axios';
import type { Product, Category } from '@/types';

export type { Product, Category };

export interface ProductFilters {
  search?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  is_organic?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  page?: number;
  per_page?: number;
}

export interface ProductsResponse {
  data: Product[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export const productsApi = {
  async getProducts(filters?: ProductFilters) {
    const { data } = await api.get<ProductsResponse>('/products', { params: filters });
    return data;
  },

  async getProduct(slug: string) {
    const { data } = await api.get<{ data: Product }>(`/products/${slug}`);
    return data.data;
  },

  async getFeaturedProducts(limit = 8) {
    const { data } = await api.get<Product[]>('/featured', { params: { limit } });
    return data;
  },

  async getRelatedProducts(productId: number, limit = 4) {
    const { data } = await api.get<Product[]>(`/products/${productId}/related`, { params: { limit } });
    return data;
  },

  async searchSuggestions(query: string) {
    const { data } = await api.get<{ suggestions: string[] }>('/search/suggestions', { params: { q: query } });
    return data.suggestions;
  },

  async searchProducts(query: string, filters?: Partial<ProductFilters>) {
    const { data } = await api.get<ProductsResponse>('/search', { params: { q: query, ...filters } });
    return data;
  },
};

export const categoriesApi = {
  async getCategories() {
    const { data } = await api.get<Category[]>('/categories');
    return data;
  },

  async getCategory(slug: string) {
    const { data } = await api.get<Category>(`/categories/${slug}`);
    return data;
  },

  async getCategoryProducts(slug: string, filters?: ProductFilters) {
    const { data } = await api.get<ProductsResponse>(`/categories/${slug}/products`, { params: filters });
    return data;
  },
};