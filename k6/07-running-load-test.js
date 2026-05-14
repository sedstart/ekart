import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct, ordersJourney, think } from "./lib/flows.js";

export const options = {
  scenarios: {
    shopper_journey: {
      executor: "ramping-vus",
      startVUs: 1,
      stages: [
        { duration: __ENV.RAMP_UP || "1m", target: Number(__ENV.TARGET_VUS || 25) },
        { duration: __ENV.HOLD || "3m", target: Number(__ENV.TARGET_VUS || 25) },
        { duration: __ENV.RAMP_DOWN || "30s", target: 0 }
      ]
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.02"],
    http_req_duration: ["p(95)<1500"],
    "http_req_duration{transaction:checkout}": ["p(95)<2000"]
  }
};

export default function () {
  const user = getUserForVu();

  authenticate(user);
  think();

  const products = browseCatalog();
  think();

  const product = inspectRandomProduct(products);
  think();

  cartJourney(product.id);
  think();

  checkoutJourney();
  think(1, 2);
  ordersJourney();
}
