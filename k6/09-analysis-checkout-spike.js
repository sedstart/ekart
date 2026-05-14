import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct } from "./lib/flows.js";

export const options = {
  scenarios: {
    checkout_spike: {
      executor: "ramping-vus",
      startVUs: 1,
      stages: [
        { duration: "20s", target: Number(__ENV.WARMUP_VUS || 5) },
        { duration: "10s", target: Number(__ENV.SPIKE_VUS || 40) },
        { duration: __ENV.SPIKE_HOLD || "40s", target: Number(__ENV.SPIKE_VUS || 40) },
        { duration: "15s", target: 0 }
      ]
    }
  },
  thresholds: {
    "http_req_duration{transaction:checkout}": ["p(95)<2500"],
    http_req_failed: ["rate<0.05"]
  }
};

export default function () {
  const user = getUserForVu();

  authenticate(user);
  const products = browseCatalog();
  const product = inspectRandomProduct(products);
  cartJourney(product.id);
  checkoutJourney();
}
