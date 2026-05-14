import { randomItem } from "https://jslib.k6.io/k6-utils/1.2.0/index.js";
import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct, ordersJourney, supportJourney, think } from "./lib/flows.js";

export const options = {
  scenarios: {
    browse: {
      executor: "constant-vus",
      exec: "browseScenario",
      vus: Number(__ENV.BROWSE_VUS || 12),
      duration: __ENV.BROWSE_DURATION || "2m"
    },
    detail: {
      executor: "constant-vus",
      exec: "detailScenario",
      vus: Number(__ENV.DETAIL_VUS || 4),
      duration: __ENV.DETAIL_DURATION || "2m"
    },
    cart: {
      executor: "constant-vus",
      exec: "cartScenario",
      vus: Number(__ENV.CART_VUS || 2),
      duration: __ENV.CART_DURATION || "2m"
    },
    checkout: {
      executor: "constant-vus",
      exec: "checkoutScenario",
      vus: Number(__ENV.CHECKOUT_VUS || 1),
      duration: __ENV.CHECKOUT_DURATION || "2m"
    },
    support: {
      executor: "constant-vus",
      exec: "supportScenario",
      vus: Number(__ENV.SUPPORT_VUS || 1),
      duration: __ENV.SUPPORT_DURATION || "2m"
    }
  }
};

export function browseScenario() {
  browseCatalog();
  think(1, 3);
}

export function detailScenario() {
  const products = browseCatalog();
  inspectRandomProduct(products);
  think(1, 2);
}

export function cartScenario() {
  const user = getUserForVu();
  authenticate(user);
  const products = browseCatalog();
  const product = inspectRandomProduct(products);
  cartJourney(product.id);
  think(1, 3);
}

export function checkoutScenario() {
  const user = getUserForVu();
  authenticate(user);
  const products = browseCatalog();
  const product = inspectRandomProduct(products);
  cartJourney(product.id);
  think(1, 2);
  checkoutJourney();
  ordersJourney();
}

export function supportScenario() {
  const user = getUserForVu();
  const action = randomItem(["session", "support"]);

  authenticate(user);
  if (action === "support") {
    supportJourney(user);
  } else {
    ordersJourney();
  }
  think(1, 2);
}
