import type { AuthResponse, Cart, Order, Product, ProductPageResponse, ProductQuery, SupportTicket } from "./types/store";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error((errorBody as { error?: string }).error || "Request failed");
  }

  return response.json() as Promise<T>;
}

export const api = {
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  refresh: (payload: { refreshToken: string }) =>
    request<AuthResponse>("/api/auth/refresh", { method: "POST", body: JSON.stringify(payload) }),
  getProducts: ({ search = "", category = "", brand = "", minPrice = 0, maxPrice = 0, sort = "relevance", page = 1, limit = 12 }: ProductQuery = {}) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "all") params.set("category", category);
    if (brand && brand !== "all") params.set("brand", brand);
    if (minPrice > 0) params.set("minPrice", String(minPrice));
    if (maxPrice > 0) params.set("maxPrice", String(maxPrice));
    if (sort && sort !== "relevance") params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(limit));
    return request<ProductPageResponse>(`/api/products?${params.toString()}`);
  },
  getProduct: (id: number) => request<Product>(`/api/products/${id}`),
  getCart: (token: string) => request<Cart>("/api/cart", { headers: { Authorization: token } }),
  addToCart: (token: string, payload: { productId: number; quantity: number }) =>
    request<Cart>("/api/cart/add", {
      method: "POST",
      headers: { Authorization: token },
      body: JSON.stringify(payload)
    }),
  removeFromCart: (token: string, payload: { productId: number; quantity: number }) =>
    request<Cart>("/api/cart/remove", {
      method: "POST",
      headers: { Authorization: token },
      body: JSON.stringify(payload)
    }),
  checkout: (token: string, payload: { shippingAddress: string; paymentMethod: string }) =>
    request<{ order: Order; cart: Cart }>("/api/checkout", {
      method: "POST",
      headers: { Authorization: token },
      body: JSON.stringify(payload)
    }),
  getOrders: (token: string) => request<{ orders: Order[] }>("/api/orders", { headers: { Authorization: token } }),
  createSupportRequest: (
    payload: { name: string; email: string; topic: string; message: string },
    token?: string
  ) =>
    request<{ ticket: SupportTicket; message: string }>("/api/support", {
      method: "POST",
      headers: token ? { Authorization: token } : undefined,
      body: JSON.stringify(payload)
    })
};
