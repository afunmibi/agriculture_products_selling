import api from './axios';
import type { Review } from '@/types';

export interface CreateReviewData {
  rating: number;
  comment?: string;
}

export interface ReviewsResponse {
  data: Review[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  rating_breakdown?: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export const reviewsApi = {
  async getProductReviews(productId: number, page = 1) {
    const { data } = await api.get<ReviewsResponse>(`/products/${productId}/reviews`, { params: { page } });
    return data;
  },

  async createReview(productId: number, reviewData: CreateReviewData) {
    const { data } = await api.post<Review>(`/products/${productId}/reviews`, reviewData);
    return data;
  },

  async deleteReview(reviewId: number) {
    await api.delete(`/reviews/${reviewId}`);
  },

  async canReview(productId: number) {
    const { data } = await api.get<{ can_review: boolean; has_reviewed: boolean }>(`/products/${productId}/can-review`);
    return data;
  },
};

export const wishlistApi = {
  async getWishlist() {
    const { data } = await api.get<{ data: { product: import('@/types').Product }[] }>('/wishlist');
    return data.data;
  },

  async addToWishlist(productId: number) {
    const { data } = await api.post('/wishlist', { product_id: productId });
    return data;
  },

  async removeFromWishlist(productId: number) {
    await api.delete(`/wishlist/${productId}`);
  },

  async checkWishlist(productId: number) {
    const { data } = await api.get<{ in_wishlist: boolean }>(`/wishlist/check/${productId}`);
    return data.in_wishlist;
  },
};

export const notificationsApi = {
  async getNotifications() {
    const { data } = await api.get<{ data: import('@/types').Notification[] }>('/notifications');
    return data.data;
  },

  async markAsRead(id: number) {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead() {
    await api.patch('/notifications/read-all');
  },

  async getUnreadCount() {
    const { data } = await api.get<{ count: number }>('/notifications/unread-count');
    return data.count;
  },
};