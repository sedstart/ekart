import { group } from "k6";
import { getUserForVu } from "./lib/users.js";
import { authenticate, browseCatalog, cartJourney, checkoutJourney, inspectRandomProduct, think } from "./lib/flows.js";

export const options = {
  scenarios: {
    browse_only: {
      executor: "constant-vus",
      exec: "browseOnly",
      vus: Number(__ENV.BROWSE_VUS || 10),
      duration: __ENV.DURATION || "4m"
    },
    transactional: {
      executor: "constant-vus",
      exec: "transactional",
      vus: Number(__ENV.TRANSACTIONAL_VUS || 5),
      duration: __ENV.DURATION || "4m"
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.03"]
  }
};

export function browseOnly() {
  group("monitor browse graph", () => {
    browseCatalog();
    think(1, 2);
  });
}

export function transactional() {
  const user = getUserForVu();

  group("monitor auth graph", () => {
    authenticate(user);
  });
  think();

  group("monitor browse and detail graphs", () => {
    const products = browseCatalog();
    const product = inspectRandomProduct(products);
    think();

    group("monitor cart graph", () => {
      cartJourney(product.id);
    });

    think();

    group("monitor checkout graph", () => {
      checkoutJourney();
    });
  });
}
