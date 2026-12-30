import pruneActiveFilters from "../../utils/pruneActiveFilters";

const headers: FilterableHeader[] = [
  { id: "name", type: "input" },
  { id: "group", type: "checkbox" },
];

describe("pruneActiveFilters", () => {
  it("returns the same reference when every filter is valid", () => {
    const filters: ActiveTableFilters = { name: "ana", group: ["A"] };

    expect(pruneActiveFilters(filters, headers)).toBe(filters);
  });

  it("removes filters whose id is not a valid header", () => {
    const filters: ActiveTableFilters = { name: "ana", city: "Porto" };

    expect(pruneActiveFilters(filters, headers)).toEqual({ name: "ana" });
  });

  it("removes every filter when there are no valid headers", () => {
    expect(pruneActiveFilters({ name: "ana", group: ["A"] }, [])).toEqual({});
  });
});
