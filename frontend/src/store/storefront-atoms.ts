import { atom } from "jotai";
import type {
  AuthState,
  AuthView,
  Cart,
  LoginFormState,
  Order,
  PageName,
  PriceRange,
  Product,
  ProductSort,
  RegisterFormState
} from "../types/store";

export const currentPageAtom = atom<PageName>("shop");
export const authAtom = atom<AuthState>({ user: null });
export const productsAtom = atom<Product[]>([]);
export const selectedProductAtom = atom<Product | null>(null);
export const cartAtom = atom<Cart>({ items: [], subtotal: 0 });
export const ordersAtom = atom<Order[]>([]);
export const categoryAtom = atom("all");
export const brandAtom = atom("all");
export const priceRangeAtom = atom<PriceRange>("all");
export const sortAtom = atom<ProductSort>("relevance");
export const searchAtom = atom("");
export const statusAtom = atom("Fresh arrivals are ready to browse.");
export const loadingAtom = atom(false);
export const loadingMoreAtom = atom(false);
export const productPageAtom = atom(1);
export const hasMoreProductsAtom = atom(false);
export const totalProductsAtom = atom(0);
export const authViewAtom = atom<AuthView>("");
export const authLoadingAtom = atom(false);
export const registerFormAtom = atom<RegisterFormState>({ name: "", email: "", password: "" });
export const loginFormAtom = atom<LoginFormState>({ email: "", password: "" });

currentPageAtom.debugLabel = "currentPage";
authAtom.debugLabel = "auth";
productsAtom.debugLabel = "products";
selectedProductAtom.debugLabel = "selectedProduct";
cartAtom.debugLabel = "cart";
ordersAtom.debugLabel = "orders";
categoryAtom.debugLabel = "category";
brandAtom.debugLabel = "brand";
priceRangeAtom.debugLabel = "priceRange";
sortAtom.debugLabel = "sort";
searchAtom.debugLabel = "search";
statusAtom.debugLabel = "status";
loadingAtom.debugLabel = "loading";
loadingMoreAtom.debugLabel = "loadingMore";
productPageAtom.debugLabel = "productPage";
hasMoreProductsAtom.debugLabel = "hasMoreProducts";
totalProductsAtom.debugLabel = "totalProducts";
authViewAtom.debugLabel = "authView";
authLoadingAtom.debugLabel = "authLoading";
registerFormAtom.debugLabel = "registerForm";
loginFormAtom.debugLabel = "loginForm";
