import { group } from "k6";
import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct, think } from "./lib/flows.js";

export const options = {
  vus: Number(__ENV.VUS || 5),
  duration: __ENV.DURATION || "1m",
  thresholds: {
    "http_req_duration{transaction:browse}": ["p(95)<500"],
    "http_req_duration{transaction:login}": ["p(95)<700"],
    "http_req_duration{transaction:cart_add}": ["p(95)<800"],
    "http_req_duration{transaction:checkout}": ["p(95)<1500"],
    http_req_failed: ["rate<0.01"]
  }
};

export default function () {
  const user = getUserForVu();

  group("authenticate within target", () => {
    authenticate(user);
  });

  think();

  group("browse within target", () => {
    const products = browseCatalog();
    const product = inspectRandomProduct(products);
    think();
    cartJourney(product.id);
    think();
    checkoutJourney();
  });
}
