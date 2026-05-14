import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { ScrollArea } from "../components/ui/scroll-area";
import { currency } from "../lib/format";
import type { Order } from "../types/store";

interface OrdersPageProps {
  orders: Order[];
}

export function OrdersPage({ orders }: OrdersPageProps) {
  return (
    <Card id="orders" role="region" aria-labelledby="orders-heading" data-testid="orders-page">
      <CardHeader>
        <CardTitle id="orders-heading">Recent orders</CardTitle>
        <CardDescription>Your latest purchases.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[32rem] pr-4" data-testid="orders-scroll-area">
          <div className="space-y-3" role="list" aria-label="Orders list">
            {orders.length === 0 ? <p className="text-sm text-slate-500" role="status" data-testid="empty-orders-state">No orders yet.</p> : null}
            {orders.map((order) => (
              <Card key={order.id} role="listitem" data-testid={`order-card-${order.id}`}>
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
  );
}
