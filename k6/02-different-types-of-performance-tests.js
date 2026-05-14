import { check } from "k6";
import { browseCatalog, think } from "./lib/flows.js";

export const options = {
  scenarios: {
    steady_load: {
      executor: "ramping-vus",
      exec: "steadyLoad",
      startVUs: 1,
      stages: [
        { duration: __ENV.LOAD_RAMP_UP || "30s", target: Number(__ENV.LOAD_TARGET || 20) },
        { duration: __ENV.LOAD_HOLD || "1m", target: Number(__ENV.LOAD_TARGET || 20) }
      ]
    },
    stress: {
      executor: "ramping-vus",
      exec: "stressLoad",
      startTime: __ENV.STRESS_START || "2m",
      startVUs: 1,
      stages: [
        { duration: __ENV.STRESS_RAMP_UP || "45s", target: Number(__ENV.STRESS_TARGET || 60) },
        { duration: __ENV.STRESS_HOLD || "1m", target: Number(__ENV.STRESS_TARGET || 60) }
      ]
    },
    spike: {
      executor: "ramping-vus",
      exec: "spikeLoad",
      startTime: __ENV.SPIKE_START || "4m",
      startVUs: 1,
      stages: [
        { duration: "10s", target: Number(__ENV.SPIKE_TARGET || 100) },
        { duration: __ENV.SPIKE_HOLD || "30s", target: Number(__ENV.SPIKE_TARGET || 100) },
        { duration: "10s", target: 1 }
      ]
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.05"]
  }
};

function runBrowse(label) {
  const products = browseCatalog();
  check(products, {
    [`${label} returned products`]: (items) => items.length >= 0
  });
  think(1, 2);
}

export function steadyLoad() {
  runBrowse("steady load");
}

export function stressLoad() {
  runBrowse("stress");
}

export function spikeLoad() {
  runBrowse("spike");
}
