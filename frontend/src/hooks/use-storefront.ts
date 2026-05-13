import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { getCollectionStatus, getPriceRangeBounds } from "../lib/catalog";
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

interface LoadProductsOptions {
  nextSearch?: string;
  nextCategory?: string;
  nextBrand?: string;
  nextPriceRange?: PriceRange;
  nextSort?: ProductSort;
  page?: number;
  reset?: boolean;
}

export function useStorefront() {
  const pageSize = 8;
  const [currentPage, setCurrentPage] = useState<PageName>("shop");
  const [auth, setAuth] = useState<AuthState>({ token: "", refreshToken: "", user: null });
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<Cart>({ items: [], subtotal: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [category, setCategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [sort, setSort] = useState<ProductSort>("relevance");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Fresh arrivals are ready to browse.");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [productPage, setProductPage] = useState(1);
  const [hasMoreProducts, setHasMoreProducts] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [authView, setAuthView] = useState<AuthView>("");
  const [authLoading, setAuthLoading] = useState(false);
  const [registerForm, setRegisterForm] = useState<RegisterFormState>({ name: "", email: "", password: "" });
  const [loginForm, setLoginForm] = useState<LoginFormState>({ email: "", password: "" });
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void loadProducts({ reset: true });
  }, []);

  useEffect(() => {
    if (auth.token) {
      void hydrateUserData(auth.token);
    }
  }, [auth.token]);

  useEffect(() => {
    if (currentPage !== "shop" || !hasMoreProducts || loading || loadingMore) {
      return;
    }

    const node = loadMoreRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry?.isIntersecting) {
          void loadMoreProducts();
        }
      },
      {
        rootMargin: "300px 0px"
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [currentPage, hasMoreProducts, loading, loadingMore, productPage, search, category, brand, priceRange, sort]);

  async function hydrateUserData(token: string): Promise<void> {
    try {
      const [cartData, orderData] = await Promise.all([api.getCart(token), api.getOrders(token)]);
      setCart({
        items: cartData.items ?? [],
        subtotal: cartData.subtotal ?? 0
      });
      setOrders(orderData.orders ?? []);
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function loadProducts({
    nextSearch = search,
    nextCategory = category,
    nextBrand = brand,
    nextPriceRange = priceRange,
    nextSort = sort,
    page = 1,
    reset = false
  }: LoadProductsOptions = {}): Promise<void> {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const { minPrice, maxPrice } = getPriceRangeBounds(nextPriceRange);
      const data = await api.getProducts({
        search: nextSearch,
        category: nextCategory,
        brand: nextBrand,
        minPrice,
        maxPrice,
        sort: nextSort,
        page,
        limit: pageSize
      });
      const nextProducts = data.products ?? [];
      setProducts((current) => (reset ? nextProducts : [...current, ...nextProducts]));
      setSelectedProduct((current) => (reset ? nextProducts[0] ?? null : current ?? nextProducts[0] ?? null));
      setProductPage(data.page ?? page);
      setHasMoreProducts(Boolean(data.hasMore));
      setTotalProducts(data.total ?? nextProducts.length);
      setStatus(getCollectionStatus(nextCategory, data.total ?? nextProducts.length, nextSearch, nextBrand));
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      if (reset) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  }

  async function applyCatalogFilters(overrides: Partial<Pick<LoadProductsOptions, "nextSearch" | "nextCategory" | "nextBrand" | "nextPriceRange" | "nextSort">> = {}): Promise<void> {
    const nextSearch = overrides.nextSearch ?? search;
    const nextCategory = overrides.nextCategory ?? category;
    const nextBrand = overrides.nextBrand ?? brand;
    const nextPriceRange = overrides.nextPriceRange ?? priceRange;
    const nextSort = overrides.nextSort ?? sort;

    setCurrentPage("shop");
    setSearch(nextSearch);
    setCategory(nextCategory);
    setBrand(nextBrand);
    setPriceRange(nextPriceRange);
    setSort(nextSort);
    await loadProducts({
      nextSearch,
      nextCategory,
      nextBrand,
      nextPriceRange,
      nextSort,
      page: 1,
      reset: true
    });
  }

  async function applyQuickCollection(nextCategory: string, nextStatus: string): Promise<void> {
    setCurrentPage("shop");
    setSearch("");
    setCategory(nextCategory);
    setBrand("all");
    setPriceRange("all");
    setSort("relevance");
    await loadProducts({
      nextSearch: "",
      nextCategory,
      nextBrand: "all",
      nextPriceRange: "all",
      nextSort: "relevance",
      page: 1,
      reset: true
    });
    setStatus(nextStatus);
  }

  async function loadMoreProducts(): Promise<void> {
    if (!hasMoreProducts || loadingMore) {
      return;
    }

    await loadProducts({
      nextSearch: search,
      nextCategory: category,
      nextBrand: brand,
      nextPriceRange: priceRange,
      nextSort: sort,
      page: productPage + 1,
      reset: false
    });
  }

  async function handleRegister(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setAuthLoading(true);
    try {
      const result = await api.register(registerForm);
      setAuth(result);
      setStatus(`Welcome, ${result.user.name}. Your account is ready.`);
      setAuthView("");
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setAuthLoading(true);
    try {
      const result = await api.login(loginForm);
      setAuth(result);
      setStatus(`Welcome back, ${result.user.name}.`);
      setAuthView("");
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAddToCart(productId: number): Promise<void> {
    if (!auth.token) {
      setAuthView("login");
      setStatus("Sign in to save items to your cart.");
      return;
    }

    try {
      const nextCart = await api.addToCart(auth.token, { productId, quantity: 1 });
      setCart({
        items: nextCart.items ?? [],
        subtotal: nextCart.subtotal ?? 0
      });
      setStatus("Added to cart.");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function handleRemoveFromCart(productId: number): Promise<void> {
    try {
      const nextCart = await api.removeFromCart(auth.token, { productId, quantity: 1 });
      setCart({
        items: nextCart.items ?? [],
        subtotal: nextCart.subtotal ?? 0
      });
      setStatus("Cart updated.");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function handleCheckout(): Promise<void> {
    if (!auth.token || cart.items.length === 0) {
      setStatus("Add something to your cart before checkout.");
      return;
    }

    try {
      const result = await api.checkout(auth.token, {
        shippingAddress: "123 Market Street",
        paymentMethod: "card"
      });
      setCart({
        items: result.cart?.items ?? [],
        subtotal: result.cart?.subtotal ?? 0
      });
      setOrders((current) => [result.order, ...current]);
      setStatus(`Order ${result.order.id} placed successfully.`);
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  function openCartPage(): void {
    setCurrentPage("cart");
  }

  function openAccountPage(): void {
    if (!auth.user) {
      setAuthView("login");
      return;
    }
    setCurrentPage("account");
  }

  function handleLogout(): void {
    setAuth({ token: "", refreshToken: "", user: null });
    setCart({ items: [], subtotal: 0 });
    setOrders([]);
    setCurrentPage("shop");
    setStatus("You’ve been logged out.");
  }

  return {
    auth,
    authLoading,
    authView,
    cart,
    brand,
    category,
    currentPage,
    hasMoreProducts,
    loadMoreRef,
    loading,
    loadingMore,
    loginForm,
    orders,
    priceRange,
    products,
    registerForm,
    search,
    selectedProduct,
    sort,
    status,
    totalProducts,
    setAuthView,
    setBrand,
    setCategory,
    setCurrentPage,
    setLoginForm,
    setPriceRange,
    setRegisterForm,
    setSearch,
    setSelectedProduct,
    setSort,
    applyCatalogFilters,
    applyQuickCollection,
    handleAddToCart,
    handleCheckout,
    handleLogin,
    handleLogout,
    handleRegister,
    handleRemoveFromCart,
    openAccountPage,
    openCartPage
  };
}
