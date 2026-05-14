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
    <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur" role="banner" data-testid="site-header">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <button className="flex items-center gap-3 text-left" onClick={onHomeClick} aria-label="Go to eKart home" data-testid="brand-home-button">
          <img src="/ekart-mark.svg" alt="eKart logo" className="h-10 w-10" />
          <div className="text-left">
            <p className="font-semibold tracking-tight">eKart</p>
            <p className="text-xs text-slate-500">Workspaces, gear, and essentials</p>
          </div>
        </button>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex" aria-label="Primary navigation" data-testid="primary-nav">
          <button className="transition hover:text-slate-950" onClick={onHomeClick} data-testid="nav-shop">Shop</button>
          {auth.user ? <button className="transition hover:text-slate-950" onClick={onOrdersClick} data-testid="nav-orders">Orders</button> : null}
          {auth.user ? <button className="transition hover:text-slate-950" onClick={onProfileClick} data-testid="nav-account">My account</button> : null}
          <button className="transition hover:text-slate-950" onClick={onSupportClick} data-testid="nav-support">Support</button>
        </nav>

        <div className="flex items-center gap-2" aria-label="Account actions" data-testid="header-actions">
          {auth.user ? (
            <Button variant="ghost" size="icon" className="relative" onClick={onCartClick} aria-label={`Open cart${cartCount > 0 ? ` with ${cartCount} items` : ""}`} data-testid="cart-button">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] text-white" aria-label={`${cartCount} items in cart`}>
                  {cartCount}
                </span>
              ) : null}
            </Button>
          ) : null}
          {!auth.user ? <Button variant="outline" onClick={onCreateAccount} data-testid="create-account-button">Create account</Button> : null}
          <Button variant={auth.user ? "outline" : "default"} onClick={auth.user ? onProfileClick : onSignIn} data-testid="sign-in-profile-button">
            {auth.user ? auth.user.name : "Sign in"}
          </Button>
          {auth.user ? <Button variant="outline" onClick={onLogout} data-testid="logout-button">Logout</Button> : null}
        </div>
      </div>
    </header>
  );
}
