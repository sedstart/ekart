import { useAtom } from "jotai";
import { useEffect, useRef } from "react";
import { api } from "../api";
import { getCollectionStatus, getPriceRangeBounds } from "../lib/catalog";
import {
  authAtom,
  authLoadingAtom,
  authViewAtom,
  brandAtom,
  cartAtom,
  categoryAtom,
  currentProductAtom,
  currentPageAtom,
  hasMoreProductsAtom,
  loadingAtom,
  loadingMoreAtom,
  loginFormAtom,
  ordersAtom,
  priceRangeAtom,
  productPageAtom,
  productsAtom,
  registerFormAtom,
  searchAtom,
  sortAtom,
  statusAtom,
  totalProductsAtom
} from "../store/storefront-atoms";
import type { PriceRange, ProductSort } from "../types/store";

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
  const pageSize = 9;
  const [currentPage, setCurrentPage] = useAtom(currentPageAtom);
  const [auth, setAuth] = useAtom(authAtom);
  const [products, setProducts] = useAtom(productsAtom);
  const [currentProduct, setCurrentProduct] = useAtom(currentProductAtom);
  const [cart, setCart] = useAtom(cartAtom);
  const [orders, setOrders] = useAtom(ordersAtom);
  const [category, setCategory] = useAtom(categoryAtom);
  const [brand, setBrand] = useAtom(brandAtom);
  const [priceRange, setPriceRange] = useAtom(priceRangeAtom);
  const [sort, setSort] = useAtom(sortAtom);
  const [search, setSearch] = useAtom(searchAtom);
  const [status, setStatus] = useAtom(statusAtom);
  const [loading, setLoading] = useAtom(loadingAtom);
  const [loadingMore, setLoadingMore] = useAtom(loadingMoreAtom);
  const [productPage, setProductPage] = useAtom(productPageAtom);
  const [hasMoreProducts, setHasMoreProducts] = useAtom(hasMoreProductsAtom);
  const [totalProducts, setTotalProducts] = useAtom(totalProductsAtom);
  const [authView, setAuthView] = useAtom(authViewAtom);
  const [authLoading, setAuthLoading] = useAtom(authLoadingAtom);
  const [registerForm, setRegisterForm] = useAtom(registerFormAtom);
  const [loginForm, setLoginForm] = useAtom(loginFormAtom);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void loadProducts({ reset: true });
    void hydrateSession();
  }, []);

  useEffect(() => {
    if (auth.user) {
      void hydrateUserData();
    }
  }, [auth.user]);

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

  async function hydrateSession(): Promise<void> {
    try {
      const result = await api.getSession();
      setAuth({ user: result.user });
    } catch {
      setAuth({ user: null });
    }
  }

  async function hydrateUserData(): Promise<void> {
    try {
      const [cartData, orderData] = await Promise.all([api.getCart(), api.getOrders()]);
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
      setAuth({ user: result.user });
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
      setAuth({ user: result.user });
      setStatus(`Welcome back, ${result.user.name}.`);
      setAuthView("");
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAddToCart(productId: number): Promise<void> {
    if (!auth.user) {
      setAuthView("login");
      setStatus("Sign in to save items to your cart.");
      return;
    }

    try {
      const nextCart = await api.addToCart({ productId, quantity: 1 });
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
      const nextCart = await api.removeFromCart({ productId, quantity: 1 });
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
    if (!auth.user || cart.items.length === 0) {
      setStatus("Add something to your cart before checkout.");
      return;
    }

    try {
      const result = await api.checkout({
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

  async function openProductPage(product: { id: number; name: string; category: string; description: string; price: number; inventory: number; rating: number }): Promise<void> {
    setCurrentProduct(product);
    setCurrentPage("product");

    try {
      const fullProduct = await api.getProduct(product.id);
      setCurrentProduct(fullProduct);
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

  async function handleLogout(): Promise<void> {
    try {
      await api.logout();
    } finally {
      setAuth({ user: null });
      setCart({ items: [], subtotal: 0 });
      setOrders([]);
      setCurrentPage("shop");
      setStatus("You’ve been logged out.");
    }
  }

  return {
    auth,
    authLoading,
    authView,
    cart,
    brand,
    category,
    currentPage,
    currentProduct,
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
    setSort,
    applyCatalogFilters,
    applyQuickCollection,
    handleAddToCart,
    handleCheckout,
    handleLogin,
    handleLogout,
    handleRegister,
    handleRemoveFromCart,
    openProductPage,
    openAccountPage,
    openCartPage
  };
}
