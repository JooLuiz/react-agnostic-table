import { createElement } from "react";

import applyFilters from "../../utils/applyFilters";

const rows: TableRowData[] = [
  { name: "Ana", group: "A", age: 30 },
  { name: "Bruno", group: "B", age: 25 },
  { name: "Carla", group: "a", age: 41 },
];

describe("applyFilters", () => {
  it("returns the same reference when there are no active filters", () => {
    expect(applyFilters(rows, {}, [{ id: "group", type: "checkbox" }])).toBe(rows);
  });

  it("returns the same reference when there are no valid filterable headers", () => {
    expect(applyFilters(rows, { group: ["A"] }, [])).toBe(rows);
  });

  it("matches checkbox filters case-insensitively", () => {
    const result = applyFilters(rows, { group: ["A"] }, [{ id: "group", type: "checkbox" }]);

    expect(result.map((row) => row.name)).toEqual(["Ana", "Carla"]);
  });

  it("ignores an empty checkbox selection", () => {
    expect(applyFilters(rows, { group: [] }, [{ id: "group", type: "checkbox" }])).toEqual(rows);
  });

  it("matches radio filters exactly and case-insensitively", () => {
    const result = applyFilters(rows, { name: "ana" }, [{ id: "name", type: "radio" }]);

    expect(result.map((row) => row.name)).toEqual(["Ana"]);
  });

  it("matches input filters as a substring, including number cells", () => {
    expect(
      applyFilters(rows, { name: "ar" }, [{ id: "name", type: "input" }]).map((row) => row.name)
    ).toEqual(["Carla"]);
    expect(
      applyFilters(rows, { age: "4" }, [{ id: "age", type: "input" }]).map((row) => row.name)
    ).toEqual(["Carla"]);
  });

  it("ignores filter values with the wrong type", () => {
    expect(applyFilters(rows, { group: "A" }, [{ id: "group", type: "checkbox" }])).toEqual(rows);
    expect(applyFilters(rows, { name: ["Ana"] }, [{ id: "name", type: "radio" }])).toEqual(rows);
    expect(applyFilters(rows, { name: ["Ana"] }, [{ id: "name", type: "input" }])).toEqual(rows);
  });

  it("ignores filters whose id is not a valid filterable header", () => {
    expect(applyFilters(rows, { group: ["A"] }, [{ id: "name", type: "input" }])).toEqual(rows);
  });

  it("never matches non-string and non-number cells", () => {
    const nodeRows: TableRowData[] = [{ name: createElement("span", null, "Ana") }, { name: "Ana" }];

    expect(applyFilters(nodeRows, { name: "ana" }, [{ id: "name", type: "input" }])).toEqual([
      { name: "Ana" },
    ]);
  });
});
