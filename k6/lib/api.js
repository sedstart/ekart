import http from "k6/http";
import { check, fail } from "k6";
import { BASE_URL, CHECKOUT_ADDRESS, CHECKOUT_PAYMENT, DEFAULT_HEADERS, PAGE_LIMIT } from "./config.js";

export function url(path) {
  return `${BASE_URL}${path}`;
}

export function login(user) {
  const response = http.post(
    url("/api/auth/login"),
    JSON.stringify({
      email: user.ValidEmail,
      password: user.ValidPassword
    }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "auth_login",
        transaction: "login"
      }
    }
  );

  check(response, {
    "login succeeded": (res) => res.status === 200
  }) || fail(`login failed for ${user.ValidEmail}: ${response.status} ${response.body}`);

  return response.json();
}

export function logout() {
  return http.post(url("/api/auth/logout"), null, {
    tags: {
      endpoint: "auth_logout",
      transaction: "logout"
    }
  });
}

export function currentSession() {
  return http.get(url("/api/auth/me"), {
    tags: {
      endpoint: "auth_me",
      transaction: "session"
    }
  });
}

function toQueryString(params) {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
}

export function listProducts(params = {}) {
  const queryString = toQueryString({
    page: String(params.page || 1),
    limit: String(params.limit || PAGE_LIMIT),
    search: params.search,
    category: params.category,
    brand: params.brand,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    sort: params.sort
  });

  return http.get(url(`/api/products?${queryString}`), {
    tags: {
      endpoint: "products_list",
      transaction: "browse"
    }
  });
}

export function getProduct(productId) {
  return http.get(url(`/api/products/${productId}`), {
    tags: {
      endpoint: "products_detail",
      transaction: "product_detail"
    }
  });
}

export function getCart() {
  return http.get(url("/api/cart"), {
    tags: {
      endpoint: "cart_get",
      transaction: "cart_view"
    }
  });
}

export function addToCart(productId, quantity = 1) {
  return http.post(
    url("/api/cart/add"),
    JSON.stringify({ productId, quantity }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "cart_add",
        transaction: "cart_add"
      }
    }
  );
}

export function removeFromCart(productId, quantity = 1) {
  return http.post(
    url("/api/cart/remove"),
    JSON.stringify({ productId, quantity }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "cart_remove",
        transaction: "cart_remove"
      }
    }
  );
}

export function checkout(overrides = {}) {
  return http.post(
    url("/api/checkout"),
    JSON.stringify({
      shippingAddress: overrides.shippingAddress || CHECKOUT_ADDRESS,
      paymentMethod: overrides.paymentMethod || CHECKOUT_PAYMENT
    }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "checkout",
        transaction: "checkout"
      }
    }
  );
}

export function getOrders() {
  return http.get(url("/api/orders"), {
    tags: {
      endpoint: "orders_get",
      transaction: "orders"
    }
  });
}

export function createSupportRequest(user, topic = "Webinar support request") {
  return http.post(
    url("/api/support"),
    JSON.stringify({
      name: user.Name,
      email: user.ValidEmail,
      topic,
      message: "Testing support flow as part of the performance webinar."
    }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "support_create",
        transaction: "support"
      }
    }
  );
}

export function healthz() {
  return http.get(url("/healthz"), {
    tags: {
      endpoint: "healthz",
      transaction: "health"
    }
  });
}
