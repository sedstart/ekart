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
    <Card id="orders">
      <CardHeader>
        <CardTitle>Recent orders</CardTitle>
        <CardDescription>Your latest purchases.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[32rem] pr-4">
          <div className="space-y-3">
            {orders.length === 0 ? <p className="text-sm text-slate-500">No orders yet.</p> : null}
            {orders.map((order) => (
              <Card key={order.id}>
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
