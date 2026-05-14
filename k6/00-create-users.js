import http from "k6/http";
import { check } from "k6";
import { SharedArray } from "k6/data";
import { BASE_URL, DEFAULT_HEADERS } from "./lib/config.js";

function parseCsv(text) {
  const [headerLine, ...rows] = text.trim().split("\n");
  const headers = headerLine.split(",").map((item) => item.trim());

  return rows
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => {
      const columns = row.split(",").map((item) => item.trim());
      return headers.reduce((record, header, index) => {
        record[header] = columns[index] || "";
        return record;
      }, {});
    });
}

const users = new SharedArray("seed-users", () => parseCsv(open("./users.csv")));

const failOnConflict = (__ENV.FAIL_ON_CONFLICT || "false").toLowerCase() === "true";

export const options = {
  vus: Number(__ENV.VUS || 1),
  iterations: users.length
};

export default function () {
  const user = users[__ITER];

  const response = http.post(
    `${BASE_URL}/api/auth/register`,
    JSON.stringify({
      name: user.Name,
      email: user.ValidEmail,
      password: user.ValidPassword
    }),
    {
      headers: DEFAULT_HEADERS,
      tags: {
        endpoint: "auth_register",
        transaction: "user_seed"
      }
    }
  );

  const ok =
    response.status === 200 || (!failOnConflict && response.status === 409);

  check(response, {
    "user created or already exists": () => ok
  });

  if (!ok) {
    throw new Error(`failed to seed user ${user.ValidEmail}: ${response.status} ${response.body}`);
  }
}
