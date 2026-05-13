import { ShieldCheck, Truck } from "lucide-react";

export function TopStrip() {
  return (
    <div className="border-b bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4" />
          <span>Free shipping on orders over $150</span>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <ShieldCheck className="h-4 w-4" />
          <span>Protected checkout and fast support</span>
        </div>
      </div>
    </div>
  );
}
