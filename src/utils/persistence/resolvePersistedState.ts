import { readStorageItem } from "./storageAccess";
import {
  getPersistenceKey,
  parsePersistedTableState,
  type PersistedTableState,
} from "./persistedTableState";

const resolvePersistedState = (
  sources: TablePersistenceSource[],
  storageKey: string
): PersistedTableState | null => {
  const key = getPersistenceKey(storageKey);

  for (let index = 0; index < sources.length; index++) {
    const parsed = parsePersistedTableState(readStorageItem(sources[index], key));

    if (parsed) {
      return parsed;
    }
  }

  return null;
};

export default resolvePersistedState;
