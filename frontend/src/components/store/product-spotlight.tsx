import type { Product } from "../../types/store";
import { categoryIcon, prettyCategory } from "../../lib/catalog";
import { currency } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface ProductSpotlightProps {
  product: Product | null;
  onAddToCart: (productId: number) => Promise<void>;
}

export function ProductSpotlight({ product, onAddToCart }: ProductSpotlightProps) {
  return (
    <Card role="region" aria-labelledby="product-spotlight-heading" data-testid="product-spotlight">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle id="product-spotlight-heading">Product spotlight</CardTitle>
          <CardDescription>{product ? "A closer look at the current product" : "Choose an item to view details"}</CardDescription>
        </div>
        {product ? <Badge variant="outline">{product.rating}/5</Badge> : null}
      </CardHeader>
      <CardContent>
        {product ? (
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl bg-slate-900 p-6 text-white">
              <div className="mb-8 flex items-center justify-between">
                <Badge className="bg-white/10 text-white hover:bg-white/10">{prettyCategory(product.category)}</Badge>
                {(() => {
                  const Icon = categoryIcon(product.category);
                  return <Icon className="h-5 w-5 text-slate-300" />;
                })()}
              </div>
              <p className="text-3xl font-semibold tracking-tight">{currency(product.price)}</p>
              <p className="mt-2 text-sm text-slate-300">{product.inventory} left in stock</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-2xl font-semibold tracking-tight">{product.name}</h3>
                <p className="text-sm text-slate-500">{product.description}</p>
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>Price: {currency(product.price)}</li>
                <li>Inventory: {product.inventory}</li>
                <li>Customer rating: {product.rating}/5</li>
              </ul>
              <Button onClick={() => onAddToCart(product.id)} aria-label={`Add ${product.name} to cart`} data-testid="spotlight-add-to-cart">Add to cart</Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Select a product to inspect more details.</p>
        )}
      </CardContent>
    </Card>
  );
}
