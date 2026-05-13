import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Separator } from "../components/ui/separator";
import { currency } from "../lib/format";
import type { Cart } from "../types/store";

interface CartPageProps {
  cart: Cart;
  onCheckout: () => Promise<void>;
  onContinueShopping: () => void;
  onRemoveFromCart: (productId: number) => Promise<void>;
}

export function CartPage({ cart, onCheckout, onContinueShopping, onRemoveFromCart }: CartPageProps) {
  return (
    <section className="grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
      <Card>
        <CardHeader>
          <CardTitle>Your cart</CardTitle>
          <CardDescription>Review your items before checkout.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {cart.items.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center">
              <p className="font-medium">Your cart is empty</p>
              <p className="mt-2 text-sm text-slate-500">Browse the catalog and add products to get started.</p>
              <Button className="mt-4" onClick={onContinueShopping}>Continue shopping</Button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.productId} className="space-y-4 rounded-xl border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-slate-500">Quantity: {item.quantity}</p>
                    <p className="text-sm text-slate-500">Unit price: {currency(item.price)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{currency(item.quantity * item.price)}</p>
                    <Button variant="ghost" size="sm" className="mt-2" onClick={() => void onRemoveFromCart(item.productId)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
            <CardDescription>{cart.items.length} items ready for checkout.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span>{currency(cart.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Shipping</span>
              <span>{cart.subtotal >= 150 ? "Free" : currency(12)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span>{currency(cart.subtotal >= 150 ? cart.subtotal : cart.subtotal + (cart.items.length ? 12 : 0))}</span>
            </div>
            <Button className="w-full" onClick={() => void onCheckout()} disabled={cart.items.length === 0}>
              Checkout
            </Button>
            <Button variant="outline" className="w-full" onClick={onContinueShopping}>
              Continue shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
