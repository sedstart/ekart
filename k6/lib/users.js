import { SharedArray } from "k6/data";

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

export const users = new SharedArray("users", () => parseCsv(open("../users.csv")));

export function getUserForVu() {
  return users[(__VU - 1) % users.length];
}
