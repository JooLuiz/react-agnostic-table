import {
  getPersistenceKey,
  parsePersistedTableState,
  serializePersistedTableState,
} from "../../../utils/persistence/persistedTableState";

const validEntry = {
  v: 1,
  page: 2,
  sort: { key: "name", direction: "desc" },
  search: { term: "ana", key: "name" },
  filters: { group: ["A", "B"], city: "Porto" },
};

const parseWith = (overrides: Record<string, unknown>) =>
  parsePersistedTableState(JSON.stringify({ ...validEntry, ...overrides }));

describe("persistedTableState", () => {
  it("prefixes the storage key", () => {
    expect(getPersistenceKey("a")).toBe("rat:a");
  });

  it.each([
    ["null input", null],
    ["invalid JSON", "not json"],
    ["an array", "[]"],
    ["a primitive", "5"],
    ["JSON null", "null"],
    ["another version", JSON.stringify({ ...validEntry, v: 2 })],
    ["a missing version", JSON.stringify({ page: 2 })],
  ])("returns null for %s", (_label, raw) => {
    expect(parsePersistedTableState(raw)).toBeNull();
  });

  it("restores a fully valid entry", () => {
    expect(parsePersistedTableState(JSON.stringify(validEntry))).toEqual({
      page: 2,
      sort: { key: "name", direction: "desc" },
      search: { term: "ana", key: "name" },
      filters: { group: ["A", "B"], city: "Porto" },
    });
  });

  it.each([0, -1, 1.5, "3", null])("drops invalid page %p and keeps other fields", (page) => {
    const parsed = parseWith({ page });

    expect(parsed).not.toHaveProperty("page");
    expect(parsed?.sort).toEqual({ key: "name", direction: "desc" });
    expect(parsed?.search).toEqual({ term: "ana", key: "name" });
  });

  it.each([
    { key: "name", direction: "up" },
    { key: 1, direction: "asc" },
    "name",
  ])("drops invalid sort %p", (sort) => {
    const parsed = parseWith({ sort });

    expect(parsed).not.toHaveProperty("sort");
    expect(parsed?.page).toBe(2);
  });

  it.each([{ term: 1, key: "name" }, { term: "ana" }, ["ana"]])(
    "drops invalid search %p",
    (search) => {
      const parsed = parseWith({ search });

      expect(parsed).not.toHaveProperty("search");
      expect(parsed?.page).toBe(2);
    }
  );

  it.each([{ group: 1 }, { group: { nested: "x" } }, { group: ["A", 2] }, ["A"]])(
    "drops invalid filters %p",
    (filters) => {
      const parsed = parseWith({ filters });

      expect(parsed).not.toHaveProperty("filters");
      expect(parsed?.page).toBe(2);
    }
  );

  it("treats an entry without fields as a valid empty entry", () => {
    expect(parsePersistedTableState('{"v":1}')).toEqual({});
  });

  it("round-trips serialized state", () => {
    const state = {
      page: 3,
      sort: { key: "city", direction: "asc" as const },
      search: { term: "x", key: "all" },
      filters: { group: ["A"] },
    };

    expect(parsePersistedTableState(serializePersistedTableState(state))).toEqual(state);
    expect(JSON.parse(serializePersistedTableState(state)).v).toBe(1);
  });

  it("does not pollute Object.prototype through a __proto__ filter key", () => {
    const parsed = parsePersistedTableState('{"v":1,"filters":{"__proto__":{"x":"1"}}}');

    expect(({} as Record<string, unknown>).x).toBeUndefined();
    expect(parsed).not.toHaveProperty("filters");

    const withArray = parsePersistedTableState('{"v":1,"filters":{"__proto__":["A"]}}');

    expect(Object.getPrototypeOf(withArray?.filters)).toBe(Object.prototype);
    expect(Object.prototype.hasOwnProperty.call(withArray?.filters, "__proto__")).toBe(true);
  });
});
