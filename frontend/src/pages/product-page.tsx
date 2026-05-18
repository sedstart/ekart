import { ArrowLeft, Package, ShieldCheck, Star, Truck } from "lucide-react";
import { categoryIcon, prettyCategory } from "../lib/catalog";
import { currency } from "../lib/format";
import type { Product } from "../types/store";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

interface ProductPageProps {
  onAddToCart: (productId: number) => Promise<void>;
  onBackToShop: () => void;
  product: Product | null;
}

export function ProductPage({ onAddToCart, onBackToShop, product }: ProductPageProps) {
  if (!product) {
    return (
      <section
        className="grid gap-6"
        role="region"
        aria-labelledby="product-unavailable-heading"
        data-testid="product-page-empty"
      >
        <Button variant="ghost" className="w-fit" onClick={onBackToShop} data-testid="product-back-button-empty">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to shop
        </Button>
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-6">
            <h1 id="product-unavailable-heading" className="text-2xl font-semibold tracking-tight">
              Product unavailable
            </h1>
            <p className="text-sm text-slate-500">We couldn&apos;t load that product right now. Try another item from the catalog.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  const Icon = categoryIcon(product.category);

  return (
    <section className="grid gap-6" role="region" aria-labelledby="product-page-heading" data-testid={`product-page-${product.id}`}>
      <Button variant="ghost" className="w-fit" onClick={onBackToShop} data-testid="product-back-button">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to shop
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="overflow-hidden">
          <CardContent className="space-y-6 p-6">
            <div className="rounded-3xl bg-slate-950 p-8 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <Badge className="bg-white/10 text-white hover:bg-white/10">{prettyCategory(product.category)}</Badge>
                  <h1 id="product-page-heading" className="max-w-2xl text-3xl font-semibold tracking-tight">
                    {product.name}
                  </h1>
                </div>
                <Icon className="h-7 w-7 text-slate-300" aria-hidden="true" />
              </div>
              <p className="mt-8 text-4xl font-semibold">{currency(product.price)}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3" role="list" aria-label="Product highlights">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4" role="listitem">
                <div className="mb-2 flex items-center gap-2 text-slate-900">
                  <Star className="h-4 w-4" />
                  <span className="text-sm font-medium">Customer rating</span>
                </div>
                <p className="text-2xl font-semibold">{product.rating.toFixed(1)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4" role="listitem">
                <div className="mb-2 flex items-center gap-2 text-slate-900">
                  <Package className="h-4 w-4" />
                  <span className="text-sm font-medium">In stock</span>
                </div>
                <p className="text-2xl font-semibold">{product.inventory}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4" role="listitem">
                <div className="mb-2 flex items-center gap-2 text-slate-900">
                  <Truck className="h-4 w-4" />
                  <span className="text-sm font-medium">Shipping</span>
                </div>
                <p className="text-sm text-slate-600">Fast delivery available in major regions.</p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">About this item</h2>
              <p className="text-sm leading-6 text-slate-600">{product.description}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-6 p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">Ready to ship</p>
              <p className="text-3xl font-semibold tracking-tight">{currency(product.price)}</p>
              <p className="text-sm text-slate-600">
                {product.inventory > 0 ? `${product.inventory} units available for immediate purchase.` : "Currently out of stock."}
              </p>
            </div>

            <Button
              className="w-full"
              onClick={() => void onAddToCart(product.id)}
              disabled={product.inventory <= 0}
              aria-label={`Add ${product.name} to cart`}
              data-testid={`product-page-add-to-cart-${product.id}`}
            >
              Add to cart
            </Button>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4" role="list" aria-label="Purchase assurances">
              <div className="flex items-start gap-3" role="listitem">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-slate-700" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Secure checkout</p>
                  <p className="text-sm text-slate-500">Protected payments and cookie-based account sessions.</p>
                </div>
              </div>
              <div className="flex items-start gap-3" role="listitem">
                <Truck className="mt-0.5 h-4 w-4 text-slate-700" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Delivery updates</p>
                  <p className="text-sm text-slate-500">Track order progress from your account after checkout.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
