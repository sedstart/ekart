import type { LucideIcon } from "lucide-react";
import { Headphones, Keyboard, Monitor, Package } from "lucide-react";
import type { PriceRange, ProductSort } from "../types/store";

export const categories: string[] = [
  "all",
  "keyboards",
  "mice",
  "monitors",
  "audio",
  "accessories",
  "video",
  "networking",
  "storage",
  "office"
];

export const brands: string[] = [
  "all",
  "Anker",
  "Audio-Technica",
  "Branch",
  "Dell",
  "Keychron",
  "LG",
  "Logitech",
  "Razer",
  "Samsung",
  "Sony",
  "TP-Link"
];

export const sortOptions: Array<{ value: ProductSort; label: string }> = [
  { value: "relevance", label: "Featured" },
  { value: "price_asc", label: "Price: Low to high" },
  { value: "price_desc", label: "Price: High to low" },
  { value: "rating_desc", label: "Top rated" },
  { value: "newest", label: "Newest arrivals" }
];

export const priceRanges: Array<{ value: PriceRange; label: string; minPrice?: number; maxPrice?: number }> = [
  { value: "all", label: "Any price" },
  { value: "under-100", label: "Under $100", maxPrice: 100 },
  { value: "100-250", label: "$100 to $250", minPrice: 100, maxPrice: 250 },
  { value: "250-500", label: "$250 to $500", minPrice: 250, maxPrice: 500 },
  { value: "500-plus", label: "$500 & above", minPrice: 500 }
];

export function prettyCategory(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getCollectionStatus(category: string, total: number, search = "", brand = ""): string {
  if (search) {
    return `${total} results for “${search}”.`;
  }
  if (brand && brand !== "all") {
    return `${total} ${brand} products available right now.`;
  }
  if (category === "accessories") {
    return `${total} accessories available right now.`;
  }
  return `${total} products available right now.`;
}

export function getPriceRangeBounds(value: PriceRange): { minPrice: number; maxPrice: number } {
  const match = priceRanges.find((item) => item.value === value);
  return {
    minPrice: match?.minPrice ?? 0,
    maxPrice: match?.maxPrice ?? 0
  };
}

export function categoryIcon(category: string): LucideIcon {
  if (category === "audio") return Headphones;
  if (category === "monitors") return Monitor;
  if (category === "keyboards") return Keyboard;
  return Package;
}
