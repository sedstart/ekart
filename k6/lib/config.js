export const BASE_URL = __ENV.BASE_URL || "http://34.226.192.62:9090";
export const PAGE_LIMIT = Number(__ENV.PAGE_LIMIT || 9);
export const THINK_TIME_MIN = Number(__ENV.THINK_TIME_MIN || 1);
export const THINK_TIME_MAX = Number(__ENV.THINK_TIME_MAX || 3);
export const USER_RAMP_UP = __ENV.USER_RAMP_UP || "30s";
export const TEST_DURATION = __ENV.TEST_DURATION || "2m";
export const STRESS_DURATION = __ENV.STRESS_DURATION || "3m";
export const SPIKE_DURATION = __ENV.SPIKE_DURATION || "1m";
export const CHECKOUT_ADDRESS = __ENV.CHECKOUT_ADDRESS || "123 Market Street";
export const CHECKOUT_PAYMENT = __ENV.CHECKOUT_PAYMENT || "card";

export const DEFAULT_HEADERS = {
  "Content-Type": "application/json"
};
