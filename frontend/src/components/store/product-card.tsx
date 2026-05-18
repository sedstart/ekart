import type { Product } from "../../types/store";
import { categoryIcon, prettyCategory } from "../../lib/catalog";
import { currency } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: number) => Promise<void>;
  onOpenProduct: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onOpenProduct }: ProductCardProps) {
  const Icon = categoryIcon(product.category);

  return (
    <Card
      className="transition hover:-translate-y-0.5 hover:shadow-md"
      role="article"
      aria-label={`${product.name} product card`}
      data-testid={`product-card-${product.id}`}
    >
      <CardContent
        className="space-y-4 p-5"
        role="button"
        tabIndex={0}
        aria-label={`View details for ${product.name}`}
        onClick={() => onOpenProduct(product)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenProduct(product);
          }
        }}
      >
        <div className="rounded-2xl bg-slate-900 p-4 text-white">
          <div className="mb-8 flex items-center justify-between">
            <Badge className="bg-white/10 text-white hover:bg-white/10">{prettyCategory(product.category)}</Badge>
            <Icon className="h-5 w-5 text-slate-300" />
          </div>
          <p className="text-2xl font-semibold tracking-tight">{currency(product.price)}</p>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold tracking-tight">{product.name}</h3>
          <p className="text-sm text-slate-500">{product.description}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{product.inventory} left in stock</p>
          <Button
            onClick={(event) => {
              event.stopPropagation();
              event.preventDefault();
              void onAddToCart(product.id);
            }}
            aria-label={`Add ${product.name} to cart`}
            data-testid={`add-to-cart-${product.id}`}
          >
            Add to cart
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
