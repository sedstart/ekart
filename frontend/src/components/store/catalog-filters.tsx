import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { brands, categories, prettyCategory, priceRanges, sortOptions } from "../../lib/catalog";
import type { PriceRange, ProductSort } from "../../types/store";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

interface CatalogFiltersProps {
  brand: string;
  category: string;
  loading: boolean;
  onApply: (overrides?: {
    nextSearch?: string;
    nextCategory?: string;
    nextBrand?: string;
    nextPriceRange?: PriceRange;
    nextSort?: ProductSort;
  }) => Promise<void>;
  priceRange: PriceRange;
  search: string;
  setBrand: (value: string) => void;
  setCategory: (value: string) => void;
  setPriceRange: (value: PriceRange) => void;
  setSearch: (value: string) => void;
  setSort: (value: ProductSort) => void;
  sort: ProductSort;
  status: string;
}

export function CatalogFilters({
  brand,
  category,
  loading,
  onApply,
  priceRange,
  search,
  setBrand,
  setCategory,
  setPriceRange,
  setSearch,
  setSort,
  sort,
  status
}: CatalogFiltersProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const activeFilterCount = [category !== "all", brand !== "all", priceRange !== "all", sort !== "relevance"].filter(Boolean).length;

  useEffect(() => {
    if (!isFilterOpen) {
      return;
    }

    function isRadixOverlay(target: EventTarget | null): boolean {
      if (!(target instanceof Element)) {
        return false;
      }

      return Boolean(target.closest("[data-radix-popper-content-wrapper], [role='listbox']"));
    }

    function handlePointerDown(event: MouseEvent): void {
      if (isRadixOverlay(event.target)) {
        return;
      }

      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setIsFilterOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isFilterOpen]);

  return (
    <Card id="catalog" role="region" aria-labelledby="catalog-filters-heading" data-testid="catalog-filters">
      <CardHeader className="pb-4">
        <CardTitle id="catalog-filters-heading">Shop the catalog</CardTitle>
        <CardDescription>Search with Enter, then refine results from the filter menu.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          className="flex flex-col gap-3 md:flex-row"
          role="search"
          aria-label="Catalog search and filters"
          data-testid="catalog-search-form"
          onSubmit={(event) => {
            event.preventDefault();
            setIsFilterOpen(false);
            void onApply();
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for keyboards, monitors, audio..."
              aria-label="Search products"
              data-testid="catalog-search-input"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative" ref={popoverRef}>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                aria-expanded={isFilterOpen}
                aria-haspopup="dialog"
                aria-controls="catalog-filter-popover"
                onClick={() => setIsFilterOpen((current) => !current)}
                data-testid="catalog-filter-toggle"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 ? <Badge variant="secondary" className="rounded-full px-2 py-0 text-[11px]">{activeFilterCount}</Badge> : null}
              </Button>
              {isFilterOpen ? (
                <div
                  id="catalog-filter-popover"
                  role="dialog"
                  aria-label="Catalog filter options"
                  className="absolute right-0 top-12 z-30 w-[min(20rem,calc(100vw-2rem))] rounded-xl border bg-white p-4 shadow-xl"
                  data-testid="catalog-filter-popover"
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-900">Category</p>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item === "all" ? "All categories" : prettyCategory(item)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-900">Brand</p>
                      <Select value={brand} onValueChange={setBrand}>
                        <SelectTrigger>
                          <SelectValue placeholder="Brand" />
                        </SelectTrigger>
                        <SelectContent>
                          {brands.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item === "all" ? "All brands" : item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-900">Price</p>
                      <Select value={priceRange} onValueChange={(value) => setPriceRange(value as PriceRange)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Price" />
                        </SelectTrigger>
                        <SelectContent>
                          {priceRanges.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-900">Sort by</p>
                      <Select value={sort} onValueChange={(value) => setSort(value as ProductSort)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                          {sortOptions.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-between gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          void onApply({
                            nextSearch: "",
                            nextCategory: "all",
                            nextBrand: "all",
                            nextPriceRange: "all",
                            nextSort: "relevance"
                          });
                          setIsFilterOpen(false);
                        }}
                        data-testid="catalog-clear-all"
                      >
                        Clear all
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          setIsFilterOpen(false);
                          void onApply();
                        }}
                        data-testid="catalog-apply-filters"
                      >
                        Apply filters
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            <Button type="submit" data-testid="catalog-search-submit">{loading ? "Loading..." : "Search"}</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void onApply({
                  nextSearch: "",
                  nextCategory: "all",
                  nextBrand: "all",
                  nextPriceRange: "all",
                  nextSort: "relevance"
                });
                setIsFilterOpen(false);
              }}
              data-testid="catalog-clear-button"
            >
              Clear
            </Button>
          </div>
        </form>
        <div className="flex flex-wrap items-center gap-2" aria-live="polite" data-testid="catalog-status">
          <p className="text-sm text-slate-500">{status}</p>
          {category !== "all" ? <Badge variant="outline">{prettyCategory(category)}</Badge> : null}
          {brand !== "all" ? <Badge variant="outline">{brand}</Badge> : null}
          {priceRange !== "all" ? <Badge variant="outline">{priceRanges.find((item) => item.value === priceRange)?.label}</Badge> : null}
        </div>
      </CardContent>
    </Card>
  );
}
