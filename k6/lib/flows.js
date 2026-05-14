import { check, fail, sleep } from "k6";
import { randomIntBetween, randomItem } from "https://jslib.k6.io/k6-utils/1.2.0/index.js";
import {
  addToCart,
  checkout,
  createSupportRequest,
  currentSession,
  getCart,
  getOrders,
  getProduct,
  listProducts,
  login,
  removeFromCart
} from "./api.js";
import { THINK_TIME_MAX, THINK_TIME_MIN } from "./config.js";

const sampleSearchTerms = ["keyboard", "monitor", "audio", "mouse", "dock"];
const sampleCategories = ["keyboards", "monitors", "audio", "mice", "accessories"];
const sampleBrands = ["Keychron", "Dell", "Sony", "Logitech", "Anker"];

export function think(min = THINK_TIME_MIN, max = THINK_TIME_MAX) {
  sleep(randomIntBetween(min, max));
}

export function authenticate(user) {
  const result = login(user);
  const session = currentSession();

  check(session, {
    "session cookie is valid": (res) => res.status === 200
  }) || fail(`session validation failed for ${user.ValidEmail}`);

  return result.user;
}

export function browseCatalog() {
  const response = listProducts({
    page: 1,
    limit: 9,
    search: randomItem(sampleSearchTerms),
    category: randomItem(sampleCategories),
    brand: randomItem(sampleBrands),
    sort: randomItem(["relevance", "price_asc", "price_desc", "rating_desc"])
  });

  check(response, {
    "catalog request succeeded": (res) => res.status === 200
  }) || fail(`catalog browse failed: ${response.status} ${response.body}`);

  const payload = response.json();
  const products = payload.products || [];
  return products;
}

export function inspectRandomProduct(products) {
  if (!products.length) {
    fail("no products returned to inspect");
  }

  const product = randomItem(products);
  const response = getProduct(product.id);

  check(response, {
    "product detail succeeded": (res) => res.status === 200
  }) || fail(`product detail failed for ${product.id}: ${response.status} ${response.body}`);

  return product;
}

export function cartJourney(productId) {
  const addResponse = addToCart(productId, 1);
  check(addResponse, {
    "add to cart succeeded": (res) => res.status === 200
  }) || fail(`add to cart failed for ${productId}: ${addResponse.status} ${addResponse.body}`);

  const cartResponse = getCart();
  check(cartResponse, {
    "get cart succeeded": (res) => res.status === 200
  }) || fail(`get cart failed: ${cartResponse.status} ${cartResponse.body}`);

  return cartResponse.json();
}

export function cleanupCart(productId) {
  const response = removeFromCart(productId, 1);
  check(response, {
    "remove from cart succeeded": (res) => res.status === 200
  }) || fail(`remove from cart failed for ${productId}: ${response.status} ${response.body}`);
}

export function checkoutJourney() {
  const response = checkout();
  check(response, {
    "checkout succeeded": (res) => res.status === 200
  }) || fail(`checkout failed: ${response.status} ${response.body}`);

  const payload = response.json();
  return payload.order;
}

export function ordersJourney() {
  const response = getOrders();
  check(response, {
    "orders request succeeded": (res) => res.status === 200
  }) || fail(`orders failed: ${response.status} ${response.body}`);

  return response.json();
}

export function supportJourney(user) {
  const response = createSupportRequest(user);
  check(response, {
    "support request succeeded": (res) => res.status === 201
  }) || fail(`support request failed: ${response.status} ${response.body}`);

  return response.json();
}
