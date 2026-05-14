import { useAtomValue } from "jotai";
import { useDebugValue } from "react";
import {
  authAtom,
  authLoadingAtom,
  authViewAtom,
  brandAtom,
  cartAtom,
  categoryAtom,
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
  selectedProductAtom,
  sortAtom,
  statusAtom,
  totalProductsAtom
} from "../../store/storefront-atoms";

export function JotaiDevtools() {
  const snapshot = {
    currentPage: useAtomValue(currentPageAtom),
    auth: useAtomValue(authAtom),
    authView: useAtomValue(authViewAtom),
    authLoading: useAtomValue(authLoadingAtom),
    cart: useAtomValue(cartAtom),
    orders: useAtomValue(ordersAtom),
    products: useAtomValue(productsAtom),
    selectedProduct: useAtomValue(selectedProductAtom),
    filters: {
      search: useAtomValue(searchAtom),
      category: useAtomValue(categoryAtom),
      brand: useAtomValue(brandAtom),
      priceRange: useAtomValue(priceRangeAtom),
      sort: useAtomValue(sortAtom)
    },
    catalogMeta: {
      loading: useAtomValue(loadingAtom),
      loadingMore: useAtomValue(loadingMoreAtom),
      productPage: useAtomValue(productPageAtom),
      hasMoreProducts: useAtomValue(hasMoreProductsAtom),
      totalProducts: useAtomValue(totalProductsAtom),
      status: useAtomValue(statusAtom)
    },
    forms: {
      login: useAtomValue(loginFormAtom),
      register: useAtomValue(registerFormAtom)
    }
  };

  useDebugValue(snapshot);
  return null;
}
