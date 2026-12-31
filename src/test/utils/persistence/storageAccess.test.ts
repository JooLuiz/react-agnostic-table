import {
  getStorage,
  readStorageItem,
  writeStorageItem,
} from "../../../utils/persistence/storageAccess";

const throwError = () => {
  throw new Error("blocked");
};

describe("storageAccess", () => {
  const localStorageDescriptor = Object.getOwnPropertyDescriptor(window, "localStorage");

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();

    if (localStorageDescriptor) {
      Object.defineProperty(window, "localStorage", localStorageDescriptor);
    }
  });

  it.each(["localStorage", "sessionStorage"] as const)("round-trips values in %s", (source) => {
    expect(writeStorageItem(source, "key", "value")).toBe(true);
    expect(readStorageItem(source, "key")).toBe("value");
  });

  it("returns null for a missing key", () => {
    expect(readStorageItem("localStorage", "missing")).toBeNull();
  });

  it("returns null when getItem throws", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(throwError);

    expect(readStorageItem("localStorage", "key")).toBeNull();
  });

  it("returns false when setItem throws", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(throwError);

    expect(() => writeStorageItem("localStorage", "key", "value")).not.toThrow();
    expect(writeStorageItem("localStorage", "key", "value")).toBe(false);
  });

  it("skips a storage whose property getter throws", () => {
    Object.defineProperty(window, "localStorage", { configurable: true, get: throwError });

    expect(getStorage("localStorage")).toBeNull();
    expect(readStorageItem("localStorage", "key")).toBeNull();
    expect(writeStorageItem("localStorage", "key", "value")).toBe(false);
  });

  it("ignores unknown sources", () => {
    expect(getStorage("cookie" as never)).toBeNull();
    expect(readStorageItem("cookie" as never, "key")).toBeNull();
    expect(writeStorageItem("cookie" as never, "key", "value")).toBe(false);
  });
});
