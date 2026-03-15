export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'owner' | 'buyer';
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  is_active: boolean;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parent_id?: number;
  children?: Category[];
  products_count?: number;
}

export interface Product {
  id: number;
  user_id: number;
  category_id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  discount_price?: number;
  unit: 'kg' | 'lb' | 'piece' | 'bunch' | 'bag' | 'liter' | 'dozen';
  stock_quantity: number;
  min_order_quantity: number;
  status: 'active' | 'inactive' | 'sold_out';
  harvest_date?: string;
  expiry_date?: string;
  is_organic: boolean;
  is_featured: boolean;
  posted_at: string;
  created_at: string;
  updated_at: string;
  owner?: User;
  category?: Category;
  images?: ProductImage[];
  tags?: Tag[];
  average_rating?: number;
  review_count?: number;
  primary_image?: ProductImage;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_path: string;
  alt_text?: string;
  sort_order: number;
  is_primary: boolean;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Order {
  id: number;
  buyer_id: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  total_amount: number;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_notes?: string;
  payment_method: 'cash_on_delivery' | 'bank_transfer' | 'card' | 'mobile_money';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  paid_at?: string;
  created_at: string;
  updated_at: string;
  buyer?: User;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
}

export interface Review {
  id: number;
  product_id: number;
  buyer_id: number;
  rating: number;
  comment?: string;
  is_approved: boolean;
  created_at: string;
  buyer?: User;
}

export interface Wishlist {
  id: number;
  user_id: number;
  product_id: number;
  created_at: string;
  product?: Product;
}

export interface Notification {
  id: number;
  type: string;
  notifiable_type: string;
  notifiable_id: number;
  data: Record<string, unknown>;
  read_at?: string;
  created_at: string;
}