import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { ScrollArea } from "../components/ui/scroll-area";
import { currency } from "../lib/format";
import type { AuthState, Cart, Order } from "../types/store";

interface AccountPageProps {
  auth: AuthState;
  cart: Cart;
  onLogout: () => void | Promise<void>;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  orders: Order[];
}

export function AccountPage({ auth, cart, onLogout, onOpenCart, onOpenOrders, orders }: AccountPageProps) {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]" aria-label="Account page" data-testid="account-page">
      <Card role="region" aria-labelledby="account-heading">
        <CardHeader>
          <CardTitle id="account-heading">My account</CardTitle>
          <CardDescription>Manage your profile and recent activity.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border p-4">
            <p className="text-sm text-slate-500">Full name</p>
            <p className="font-medium">{auth.user?.name ?? "Guest"}</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-slate-500">Email</p>
            <p className="font-medium">{auth.user?.email ?? "Not signed in"}</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-slate-500">Saved cart items</p>
            <p className="font-medium">{cart.items.length}</p>
          </div>
          <Button variant="outline" className="w-full" onClick={onOpenCart} data-testid="account-view-cart">View cart</Button>
          <Button variant="outline" className="w-full" onClick={onOpenOrders} data-testid="account-view-orders">View orders</Button>
          <Button className="w-full" onClick={onLogout} data-testid="account-logout">Logout</Button>
        </CardContent>
      </Card>

      <Card role="region" aria-labelledby="account-activity-heading">
        <CardHeader>
          <CardTitle id="account-activity-heading">Recent activity</CardTitle>
          <CardDescription>Your latest orders and account activity.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[28rem] pr-4" data-testid="account-activity-scroll">
            <div className="space-y-3" role="list" aria-label="Account activity list">
              {orders.length === 0 ? <p className="text-sm text-slate-500" role="status" data-testid="empty-account-activity">No orders yet.</p> : null}
              {orders.map((order) => (
                <Card key={order.id} role="listitem" data-testid={`account-order-${order.id}`}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">{order.id}</p>
                      <Badge variant="secondary">{order.status}</Badge>
                    </div>
                    <p className="text-sm text-slate-500">{order.itemCount} items, total {currency(order.total)}</p>
                    <p className="text-xs text-slate-400">{order.createdAt}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </section>
  );
}
