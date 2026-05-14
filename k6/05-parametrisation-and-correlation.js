import { group } from "k6";
import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct, ordersJourney, think } from "./lib/flows.js";

export const options = {
  vus: Number(__ENV.VUS || 3),
  iterations: Number(__ENV.ITERS || 6),
  thresholds: {
    http_req_failed: ["rate<0.01"]
  }
};

export default function () {
  const user = getUserForVu();

  group("parameterized login from CSV", () => {
    authenticate(user);
  });

  think();

  group("correlate product IDs from live catalog", () => {
    const products = browseCatalog();
    const selected = inspectRandomProduct(products);
    cartJourney(selected.id);
    think();
    checkoutJourney();
    ordersJourney();
  });
}
