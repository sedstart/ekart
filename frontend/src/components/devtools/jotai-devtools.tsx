import { useAtomValue } from "jotai";
import { Bug, X } from "lucide-react";
import { useDebugValue, useEffect, useMemo, useState } from "react";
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
} from "../../store/storefront-atoms";
import { cn } from "../../lib/utils";

export function JotaiDevtools() {
  const snapshot = {
    currentPage: useAtomValue(currentPageAtom),
    auth: useAtomValue(authAtom),
    authView: useAtomValue(authViewAtom),
    authLoading: useAtomValue(authLoadingAtom),
    cart: useAtomValue(cartAtom),
    orders: useAtomValue(ordersAtom),
    products: useAtomValue(productsAtom),
    currentProduct: useAtomValue(currentProductAtom),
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

  const [isVisible, setIsVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const formattedSnapshot = useMemo(() => JSON.stringify(snapshot, null, 2), [snapshot]);

  useEffect(() => {
    const isDevelopment =
      (typeof process !== "undefined" && process.env.NODE_ENV === "development") || import.meta.env.DEV;
    const shouldShowFromLocalStorage =
      typeof window !== "undefined" &&
      (window.localStorage.getItem("SHOW_DEVTOOLS") === "true" || window.localStorage.getItem("SHOW_DEVTOOLS") === "1");

    setIsVisible(isDevelopment || shouldShowFromLocalStorage);
  }, []);

  useDebugValue(snapshot);

  if (!isVisible) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        aria-label={isOpen ? "Close devtools" : "Open devtools"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="fixed bottom-4 right-4 z-50 flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-lg transition hover:border-slate-400 hover:text-slate-950"
        data-testid="devtools-trigger"
      >
        {isOpen ? <X className="h-4 w-4" /> : <Bug className="h-4 w-4" />}
      </button>

      <div
        className={cn(
          "fixed bottom-14 right-4 z-50 w-[min(28rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
        role="dialog"
        aria-label="Storefront devtools"
        data-testid="devtools-panel"
      >
        <div className="border-b border-slate-200 px-4 py-3">
          <p className="text-sm font-semibold text-slate-950">Storefront devtools</p>
          <p className="text-xs text-slate-500">Visible in development or when `SHOW_DEVTOOLS` is enabled.</p>
        </div>
        <pre className="max-h-[24rem] overflow-auto bg-slate-950 p-4 text-xs text-slate-100">
          <code>{formattedSnapshot}</code>
        </pre>
      </div>
    </>
  );
}
