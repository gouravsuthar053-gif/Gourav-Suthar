
export type Category = 'All' | 'Furniture' | 'Kitchen' | 'Decor';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  originalPrice?: number;
  description: string;
  image: string;
  woodType: string;
  rating: number;
  reviewCount: number;
  isAssured?: boolean;
  specifications?: ProductSpec[];
  reviews?: ProductReview[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface UserProfile {
  name: string;
  email: string;
  address: string;
  location: string;
}

export interface Order {
  id: string;
  customerName: string;
  shippingAddress?: string;
  items: CartItem[];
  total: number;
  discount: number;
  date: string;
  status: 'Processing' | 'Shipped' | 'Delivered';
}

export enum AppView {
  STORE = 'STORE',
  CART = 'CART',
  PROFILE = 'PROFILE',
  ORDERS = 'ORDERS',
  LOGIN = 'LOGIN',
  SELLER = 'SELLER',
  WISHLIST = 'WISHLIST',
  PRODUCT_DETAIL = 'PRODUCT_DETAIL',
  LIVE_CONSULTATION = 'LIVE_CONSULTATION'
}
