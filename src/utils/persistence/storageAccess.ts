const getStorage = (source: TablePersistenceSource): Storage | null => {
  if (typeof window === "undefined") {
    return null;
  }

  if (source !== "localStorage" && source !== "sessionStorage") {
    return null;
  }

  // Accessing the storage property itself throws when storage is blocked.
  try {
    return window[source] ?? null;
  } catch {
    return null;
  }
};

const readStorageItem = (source: TablePersistenceSource, key: string): string | null => {
  const storage = getStorage(source);

  if (!storage) {
    return null;
  }

  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorageItem = (
  source: TablePersistenceSource,
  key: string,
  value: string
): boolean => {
  const storage = getStorage(source);

  if (!storage) {
    return false;
  }

  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export { getStorage, readStorageItem, writeStorageItem };
