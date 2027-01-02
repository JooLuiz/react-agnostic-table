import getPersistedFeatures from "../../../utils/persistence/getPersistedFeatures";

const noExternal = { pagination: false, sorting: false, search: false };
const allOn = { pagination: true, sorting: true, search: true, filters: true };
const allOff = { pagination: false, sorting: false, search: false, filters: false };

describe("getPersistedFeatures", () => {
  it("disables everything without a config", () => {
    expect(getPersistedFeatures(undefined, noExternal)).toEqual(allOff);
  });

  it("enables every feature by default", () => {
    expect(getPersistedFeatures({ storageKey: "k" }, noExternal)).toEqual(allOn);
  });

  it("disables everything for an empty or non-string storage key", () => {
    expect(getPersistedFeatures({ storageKey: "" }, noExternal)).toEqual(allOff);
    expect(getPersistedFeatures({ storageKey: 5 as never }, noExternal)).toEqual(allOff);
  });

  it.each(["pagination", "sorting", "search", "filters"] as const)(
    "turns off only %s when its feature is false",
    (feature) => {
      expect(
        getPersistedFeatures({ storageKey: "k", features: { [feature]: false } }, noExternal)
      ).toEqual({ ...allOn, [feature]: false });
    }
  );

  it.each(["pagination", "sorting", "search"] as const)(
    "turns off only %s in external mode",
    (mode) => {
      expect(
        getPersistedFeatures({ storageKey: "k" }, { ...noExternal, [mode]: true })
      ).toEqual({ ...allOn, [mode]: false });
    }
  );

  it("keeps filters on when every other mode is external", () => {
    expect(
      getPersistedFeatures({ storageKey: "k" }, { pagination: true, sorting: true, search: true })
    ).toEqual({ ...allOff, filters: true });
  });
});
