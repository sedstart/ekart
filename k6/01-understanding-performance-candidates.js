import { check, group } from "k6";
import { healthz } from "./lib/api.js";
import { browseCatalog, inspectRandomProduct } from "./lib/flows.js";

export const options = {
  vus: Number(__ENV.VUS || 1),
  iterations: Number(__ENV.ITERS || 1),
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<1000"]
  }
};

export default function () {
  group("health candidate", () => {
    const response = healthz();
    check(response, {
      "healthz is 200": (res) => res.status === 200
    });
  });

  group("browse candidates", () => {
    const products = browseCatalog();
    inspectRandomProduct(products);
  });
}
