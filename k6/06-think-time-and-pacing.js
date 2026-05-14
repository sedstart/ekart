import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, inspectRandomProduct, think } from "./lib/flows.js";

export const options = {
  scenarios: {
    paced_users: {
      executor: "constant-arrival-rate",
      rate: Number(__ENV.RATE || 6),
      timeUnit: "1m",
      duration: __ENV.DURATION || "3m",
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 10),
      maxVUs: Number(__ENV.MAX_VUS || 20)
    }
  }
};

export default function () {
  const user = getUserForVu();

  authenticate(user);
  think(2, 5);

  const products = browseCatalog();
  think(2, 4);

  const product = inspectRandomProduct(products);
  think(1, 3);

  cartJourney(product.id);
  think(3, 6);
}
