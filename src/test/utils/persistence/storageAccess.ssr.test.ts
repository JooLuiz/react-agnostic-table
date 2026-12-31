/** @jest-environment node */
import { readStorageItem, writeStorageItem } from "../../../utils/persistence/storageAccess";
import resolvePersistedState from "../../../utils/persistence/resolvePersistedState";

describe("storageAccess without window", () => {
  it("has no window in this environment", () => {
    expect(typeof window).toBe("undefined");
  });

  it("reads null and skips writes without throwing", () => {
    expect(readStorageItem("localStorage", "key")).toBeNull();
    expect(writeStorageItem("sessionStorage", "key", "value")).toBe(false);
  });

  it("resolves no persisted state", () => {
    expect(resolvePersistedState(["localStorage", "sessionStorage"], "k")).toBeNull();
  });
});
