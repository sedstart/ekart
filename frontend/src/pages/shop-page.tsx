import type { RefObject } from "react";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { CatalogFilters } from "../components/store/catalog-filters";
import { ProductCard } from "../components/store/product-card";
import { StoreHero } from "../sections/store-hero";
import type { PriceRange, Product, ProductSort } from "../types/store";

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
  category: string;
  hasMoreProducts: boolean;
  loadMoreRef: RefObject<HTMLDivElement>;
  loading: boolean;
  loadingMore: boolean;
  onAddToCart: (productId: number) => Promise<void>;
  onOpenProduct: (product: Product) => void;
  priceRange: PriceRange;
  products: Product[];
  search: string;
  setBrand: (value: string) => void;
  setCategory: (value: string) => void;
  setPriceRange: (value: PriceRange) => void;
  setSearch: (value: string) => void;
  setSort: (value: ProductSort) => void;
  sort: ProductSort;
  status: string;
  totalProducts: number;
}

export function ShopPage({
  applyCatalogFilters,
  applyQuickCollection,
  brand,
  category,
  hasMoreProducts,
  loadMoreRef,
  loading,
  loadingMore,
  onAddToCart,
  onOpenProduct,
  priceRange,
  products,
  search,
  setBrand,
  setCategory,
  setPriceRange,
  setSearch,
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

      <section className="grid gap-6" aria-label="Shop catalog content" data-testid="shop-page">
        <Card role="region" aria-labelledby="more-to-explore-heading" data-testid="catalog-results">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle id="more-to-explore-heading">Products</CardTitle>
              <CardDescription>Browse the catalog.</CardDescription>
            </div>
            <Badge variant="outline">{products.length} loaded</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" role="list" aria-label="More products list">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onOpenProduct={onOpenProduct} />
              ))}
            </div>
            <div className="mt-6 flex flex-col items-center gap-3" aria-live="polite">
              <div ref={loadMoreRef} className="h-2 w-full" data-testid="catalog-load-more-sentinel" />
              {loadingMore ? <p className="text-sm text-slate-500" data-testid="catalog-loading-more">Loading more products...</p> : null}
              {!hasMoreProducts && totalProducts > 8 ? (
                <p className="text-sm text-slate-500" data-testid="catalog-end-of-results">You&apos;ve reached the end of the catalog.</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
