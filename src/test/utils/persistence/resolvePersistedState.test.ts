import resolvePersistedState from "../../../utils/persistence/resolvePersistedState";

const entry = (page: number) => JSON.stringify({ v: 1, page });

describe("resolvePersistedState", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns the first valid source in order", () => {
    localStorage.setItem("rat:k", entry(2));
    sessionStorage.setItem("rat:k", entry(3));

    expect(resolvePersistedState(["sessionStorage", "localStorage"], "k")).toEqual({ page: 3 });
    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toEqual({ page: 2 });
  });

  it("falls through a corrupt entry to the next source", () => {
    localStorage.setItem("rat:k", "{corrupt");
    sessionStorage.setItem("rat:k", entry(4));

    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toEqual({ page: 4 });
  });

  it("stops at a valid entry without fields", () => {
    localStorage.setItem("rat:k", '{"v":1}');
    sessionStorage.setItem("rat:k", entry(4));

    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toEqual({});
  });

  it("returns null when nothing is stored", () => {
    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toBeNull();
  });

  it("returns null for empty sources", () => {
    localStorage.setItem("rat:k", entry(2));

    expect(resolvePersistedState([], "k")).toBeNull();
  });

  it("skips a source whose getItem throws", () => {
    sessionStorage.setItem("rat:k", entry(5));
    jest.spyOn(Storage.prototype, "getItem").mockImplementationOnce(() => {
      throw new Error("blocked");
    });

    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toEqual({ page: 5 });
  });

  it("isolates different storage keys", () => {
    localStorage.setItem("rat:a", entry(2));

    expect(resolvePersistedState(["localStorage"], "b")).toBeNull();
  });
});
