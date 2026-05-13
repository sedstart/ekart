import { ShoppingCart } from "lucide-react";
import type { AuthState } from "../../types/store";
import { Button } from "../ui/button";

interface NavbarProps {
  auth: AuthState;
  cartCount: number;
  onCartClick: () => void;
  onCreateAccount: () => void;
  onHomeClick: () => void;
  onLogout: () => void;
  onOrdersClick: () => void;
  onProfileClick: () => void;
  onSignIn: () => void;
  onSupportClick: () => void;
}

export function Navbar({
  auth,
  cartCount,
  onCartClick,
  onCreateAccount,
  onHomeClick,
  onLogout,
  onOrdersClick,
  onProfileClick,
  onSignIn,
  onSupportClick
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <button className="flex items-center gap-3 text-left" onClick={onHomeClick}>
          <img src="/ekart-mark.svg" alt="eKart logo" className="h-10 w-10" />
          <div className="text-left">
            <p className="font-semibold tracking-tight">eKart</p>
            <p className="text-xs text-slate-500">Workspaces, gear, and essentials</p>
          </div>
        </button>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <button className="transition hover:text-slate-950" onClick={onHomeClick}>Shop</button>
          {auth.user ? <button className="transition hover:text-slate-950" onClick={onOrdersClick}>Orders</button> : null}
          {auth.user ? <button className="transition hover:text-slate-950" onClick={onProfileClick}>My account</button> : null}
          <button className="transition hover:text-slate-950" onClick={onSupportClick}>Support</button>
        </nav>

        <div className="flex items-center gap-2">
          {auth.user ? (
            <Button variant="ghost" size="icon" className="relative" onClick={onCartClick}>
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] text-white">
                  {cartCount}
                </span>
              ) : null}
            </Button>
          ) : null}
          {!auth.user ? <Button variant="outline" onClick={onCreateAccount}>Create account</Button> : null}
          <Button variant={auth.user ? "outline" : "default"} onClick={auth.user ? onProfileClick : onSignIn}>
            {auth.user ? auth.user.name : "Sign in"}
          </Button>
          {auth.user ? <Button variant="outline" onClick={onLogout}>Logout</Button> : null}
        </div>
      </div>
    </header>
  );
}
