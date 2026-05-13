export type PageName = "shop" | "cart" | "orders" | "support" | "account";
export type AuthView = "" | "login" | "register";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface AuthState {
  token: string;
  refreshToken: string;
  user: AuthUser | null;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  inventory: number;
  rating: number;
}

export interface ProductPageResponse {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export type ProductSort = "relevance" | "price_asc" | "price_desc" | "rating_desc" | "newest";
export type PriceRange = "all" | "under-100" | "100-250" | "250-500" | "500-plus";

export interface ProductQuery {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface CartItem {
  productId: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
}

export interface Order {
  id: string;
  userId: number;
  itemCount: number;
  total: number;
  status: string;
  createdAt: string;
}

export interface RegisterFormState {
  name: string;
  email: string;
  password: string;
}

export interface LoginFormState {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: AuthUser;
}

export interface SupportTicket {
  id: string;
  userId?: number;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: string;
  createdAt: string;
}
