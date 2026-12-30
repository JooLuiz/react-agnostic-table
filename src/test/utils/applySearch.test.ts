import { createElement } from "react";

import applySearch from "../../utils/applySearch";
import { ALL_SEARCH_KEY } from "../../utils/consts";

const rows: TableRowData[] = [
  { name: "Ana", city: "Porto", age: 30 },
  { name: "Bruno", city: "Lisbon", age: 25 },
  { name: "Porter", city: "Braga", age: 41 },
];

const headers = ["name", "city", "age"];

describe("applySearch", () => {
  it("returns the same reference for an empty or whitespace term", () => {
    expect(applySearch(rows, "", ALL_SEARCH_KEY, headers)).toBe(rows);
    expect(applySearch(rows, "   ", ALL_SEARCH_KEY, headers)).toBe(rows);
  });

  it("returns the same reference when there are no searchable headers", () => {
    expect(applySearch(rows, "ana", ALL_SEARCH_KEY, [])).toBe(rows);
  });

  it("searches every valid header with the all key", () => {
    const result = applySearch(rows, "port", ALL_SEARCH_KEY, headers);

    expect(result.map((row) => row.name)).toEqual(["Ana", "Porter"]);
  });

  it("searches only the selected column for a specific key", () => {
    const result = applySearch(rows, "port", "city", headers);

    expect(result.map((row) => row.name)).toEqual(["Ana"]);
  });

  it("falls back to every header when the key is invalid", () => {
    const result = applySearch(rows, "port", "unknown", headers);

    expect(result.map((row) => row.name)).toEqual(["Ana", "Porter"]);
  });

  it("matches number cells", () => {
    expect(applySearch(rows, "25", "age", headers).map((row) => row.name)).toEqual(["Bruno"]);
  });

  it("skips non-string and non-number cells", () => {
    const nodeRows: TableRowData[] = [{ name: createElement("span", null, "Ana") }, { name: "Ana" }];

    expect(applySearch(nodeRows, "ana", ALL_SEARCH_KEY, ["name"])).toEqual([{ name: "Ana" }]);
  });
});
