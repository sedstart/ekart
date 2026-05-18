import { AuthDialog } from "./components/auth/auth-dialog";
import { JotaiDevtools } from "./components/devtools/jotai-devtools";
import { Navbar } from "./components/layout/navbar";
import { TopStrip } from "./components/layout/top-strip";
import { useStorefront } from "./hooks/use-storefront";
import { AccountPage } from "./pages/account-page";
import { CartPage } from "./pages/cart-page";
import { OrdersPage } from "./pages/orders-page";
import { ProductPage } from "./pages/product-page";
import { ShopPage } from "./pages/shop-page";
import { SupportPage } from "./pages/support-page";

export default function App() {
  const storefront = useStorefront();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950" data-testid="app-shell">
      <TopStrip />

      <Navbar
        auth={storefront.auth}
        cartCount={storefront.cart.items.length}
        onCartClick={storefront.openCartPage}
        onCreateAccount={() => storefront.setAuthView("register")}
        onHomeClick={() => storefront.setCurrentPage("shop")}
        onLogout={storefront.handleLogout}
        onOrdersClick={() => storefront.setCurrentPage("orders")}
        onProfileClick={storefront.openAccountPage}
        onSignIn={() => storefront.setAuthView("login")}
        onSupportClick={() => storefront.setCurrentPage("support")}
      />

      <AuthDialog
        authLoading={storefront.authLoading}
        authView={storefront.authView}
        loginForm={storefront.loginForm}
        onLoginSubmit={storefront.handleLogin}
        onOpenChange={(open) => storefront.setAuthView(open ? storefront.authView || "login" : "")}
        onRegisterSubmit={storefront.handleRegister}
        registerForm={storefront.registerForm}
        setAuthView={storefront.setAuthView}
        setLoginForm={storefront.setLoginForm}
        setRegisterForm={storefront.setRegisterForm}
      />

      <main
        id="main-content"
        role="main"
        aria-label="eKart main content"
        className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6"
        data-testid="main-content"
      >
        {storefront.currentPage === "shop" ? (
          <ShopPage
            applyCatalogFilters={storefront.applyCatalogFilters}
            applyQuickCollection={storefront.applyQuickCollection}
            brand={storefront.brand}
            category={storefront.category}
            hasMoreProducts={storefront.hasMoreProducts}
            loadMoreRef={storefront.loadMoreRef}
            loading={storefront.loading}
            loadingMore={storefront.loadingMore}
            onAddToCart={storefront.handleAddToCart}
            onOpenProduct={storefront.openProductPage}
            priceRange={storefront.priceRange}
            products={storefront.products}
            search={storefront.search}
            setBrand={storefront.setBrand}
            setCategory={storefront.setCategory}
            setPriceRange={storefront.setPriceRange}
            setSearch={storefront.setSearch}
            setSort={storefront.setSort}
            sort={storefront.sort}
            status={storefront.status}
            totalProducts={storefront.totalProducts}
          />
        ) : null}

        {storefront.currentPage === "product" ? (
          <ProductPage
            onAddToCart={storefront.handleAddToCart}
            onBackToShop={() => storefront.setCurrentPage("shop")}
            product={storefront.currentProduct}
          />
        ) : null}

        {storefront.currentPage === "cart" ? (
          <CartPage
            cart={storefront.cart}
            onCheckout={storefront.handleCheckout}
            onContinueShopping={() => storefront.setCurrentPage("shop")}
            onRemoveFromCart={storefront.handleRemoveFromCart}
          />
        ) : null}

        {storefront.currentPage === "orders" ? <OrdersPage orders={storefront.orders} /> : null}
        {storefront.currentPage === "support" ? <SupportPage auth={storefront.auth} /> : null}

        {storefront.currentPage === "account" ? (
          <AccountPage
            auth={storefront.auth}
            cart={storefront.cart}
            onLogout={storefront.handleLogout}
            onOpenCart={storefront.openCartPage}
            onOpenOrders={() => storefront.setCurrentPage("orders")}
            orders={storefront.orders}
          />
        ) : null}
      </main>

      <JotaiDevtools />
    </div>
  );
}
