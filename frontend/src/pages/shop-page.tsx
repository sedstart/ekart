import type { RefObject } from "react";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { CatalogFilters } from "../components/store/catalog-filters";
import { ProductCard } from "../components/store/product-card";
import { ProductSpotlight } from "../components/store/product-spotlight";
import { StoreHero } from "../sections/store-hero";
import type { Cart, Order, PriceRange, Product, ProductSort } from "../types/store";

interface ShopPageProps {
  applyCatalogFilters: (overrides?: {
    nextSearch?: string;
    nextCategory?: string;
    nextBrand?: string;
    nextPriceRange?: PriceRange;
    nextSort?: ProductSort;
  }) => Promise<void>;
  applyQuickCollection: (nextCategory: string, nextStatus: string) => Promise<void>;
  brand: string;
  cart: Cart;
  category: string;
  hasMoreProducts: boolean;
  loadMoreRef: RefObject<HTMLDivElement>;
  loading: boolean;
  loadingMore: boolean;
  onAddToCart: (productId: number) => Promise<void>;
  orders: Order[];
  priceRange: PriceRange;
  products: Product[];
  search: string;
  selectedProduct: Product | null;
  setBrand: (value: string) => void;
  setCategory: (value: string) => void;
  setPriceRange: (value: PriceRange) => void;
  setSearch: (value: string) => void;
  setSelectedProduct: (product: Product) => void;
  setSort: (value: ProductSort) => void;
  sort: ProductSort;
  status: string;
  totalProducts: number;
}

export function ShopPage({
  applyCatalogFilters,
  applyQuickCollection,
  brand,
  cart,
  category,
  hasMoreProducts,
  loadMoreRef,
  loading,
  loadingMore,
  onAddToCart,
  orders,
  priceRange,
  products,
  search,
  selectedProduct,
  setBrand,
  setCategory,
  setPriceRange,
  setSearch,
  setSelectedProduct,
  setSort,
  sort,
  status,
  totalProducts
}: ShopPageProps) {
  return (
    <>
      <StoreHero
        onBrowseAccessories={() => applyQuickCollection("accessories", "Showing accessories for chargers, docks, and desk essentials.")}
        onBrowsePopular={() => applyQuickCollection("all", "Showing the most popular picks across the full catalog.")}
      />

      <CatalogFilters
        brand={brand}
        category={category}
        loading={loading}
        onApply={applyCatalogFilters}
        priceRange={priceRange}
        search={search}
        setBrand={setBrand}
        setCategory={setCategory}
        setPriceRange={setPriceRange}
        setSearch={setSearch}
        setSort={setSort}
        sort={sort}
        status={status}
      />

      <section className="grid gap-6">
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Featured products</CardTitle>
                <CardDescription>Discover standout picks for your setup.</CardDescription>
              </div>
              <Badge variant="outline">{products.length} of {totalProducts}</Badge>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {products.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onSelect={setSelectedProduct} />
                ))}
              </div>
            </CardContent>
          </Card>

          <ProductSpotlight product={selectedProduct} onAddToCart={onAddToCart} />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>More to explore</CardTitle>
              <CardDescription>Browse the rest of the catalog.</CardDescription>
            </div>
            <Badge variant="outline">{products.length} loaded</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {products.slice(4).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onSelect={setSelectedProduct} />
              ))}
            </div>
            <div className="mt-6 flex flex-col items-center gap-3">
              <div ref={loadMoreRef} className="h-2 w-full" />
              {loadingMore ? <p className="text-sm text-slate-500">Loading more products...</p> : null}
              {!hasMoreProducts && totalProducts > 8 ? (
                <p className="text-sm text-slate-500">You&apos;ve reached the end of the catalog.</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
