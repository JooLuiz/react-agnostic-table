import { useEffect, useState } from "react";

import getValidHeaders from "../utils/getValidHeaders";
import { ALL_SEARCH_KEY } from "../utils/consts";
import getPersistedFeatures from "../utils/persistence/getPersistedFeatures";
import resolvePersistedState from "../utils/persistence/resolvePersistedState";
import { writeStorageItem } from "../utils/persistence/storageAccess";
import {
  getPersistenceKey,
  serializePersistedTableState,
  type PersistedTableState,
} from "../utils/persistence/persistedTableState";

type UseTablePersistenceOptions = {
  persistence?: TablePersistenceConfig;
  headers: Record<string, string>;
  sortableHeaders?: string[];
  initialPage: number;
  isExternalPagination: boolean;
  isExternalSorting: boolean;
  isExternalSearch: boolean;
  showSearchInput: boolean;
  showFilterInput: boolean;
};

const DEFAULT_SOURCES: TablePersistenceSource[] = ["localStorage"];

const useTablePersistence = ({
  persistence,
  headers,
  sortableHeaders,
  initialPage,
  isExternalPagination,
  isExternalSorting,
  isExternalSearch,
  showSearchInput,
  showFilterInput,
}: UseTablePersistenceOptions) => {
  const features = getPersistedFeatures(persistence, {
    pagination: isExternalPagination,
    sorting: isExternalSorting,
    search: isExternalSearch,
  });
  // A hidden control leaves no way to clear its state, so its slice is neither read nor written.
  const persistSearch = features.search && showSearchInput;
  const persistFilters = features.filters && showFilterInput;
  const sources = persistence?.sources ?? DEFAULT_SOURCES;
  const storageKey = persistence?.storageKey ?? "";
  const anyFeature =
    features.pagination || features.sorting || persistSearch || persistFilters;
  const shouldSync = !!persistence && persistence.syncOnChange !== false;
  const firstSource: TablePersistenceSource | undefined = sources[0];

  // One storage read per mount; every slice initializer below reads this snapshot.
  const [hydrated] = useState<PersistedTableState | null>(() =>
    anyFeature ? resolvePersistedState(sources, storageKey) : null
  );

  const [currentPage, setCurrentPage] = useState(() =>
    features.pagination && hydrated?.page !== undefined ? hydrated.page : initialPage
  );

  const [sortConfig, setSortConfig] = useState<SortConfig | null>(() => {
    const storedSort = features.sorting ? hydrated?.sort : undefined;

    if (!storedSort || !getValidHeaders(headers, sortableHeaders).includes(storedSort.key)) {
      return null;
    }

    return storedSort;
  });

  const [searchTerm, setSearchTerm] = useState(() =>
    persistSearch && hydrated?.search ? hydrated.search.term : ""
  );

  const [searchKey, setSearchKey] = useState(() =>
    persistSearch && hydrated?.search ? hydrated.search.key : ALL_SEARCH_KEY
  );

  const [activeFilters, setActiveFilters] = useState<ActiveTableFilters>(() =>
    persistFilters ? hydrated?.filters ?? {} : {}
  );

  useEffect(() => {
    if (!shouldSync || firstSource === undefined || !anyFeature) {
      return;
    }

    const entry: PersistedTableState = {};

    if (features.pagination) {
      entry.page = currentPage;
    }

    if (features.sorting && sortConfig) {
      entry.sort = sortConfig;
    }

    if (persistSearch) {
      entry.search = { term: searchTerm, key: searchKey };
    }

    if (persistFilters) {
      entry.filters = activeFilters;
    }

    writeStorageItem(
      firstSource,
      getPersistenceKey(storageKey),
      serializePersistedTableState(entry)
    );
  }, [
    activeFilters,
    anyFeature,
    currentPage,
    features.pagination,
    features.sorting,
    firstSource,
    persistFilters,
    persistSearch,
    searchKey,
    searchTerm,
    shouldSync,
    sortConfig,
    storageKey,
  ]);

  return {
    currentPage,
    setCurrentPage,
    sortConfig,
    setSortConfig,
    searchTerm,
    setSearchTerm,
    searchKey,
    setSearchKey,
    activeFilters,
    setActiveFilters,
    persistsPage: features.pagination,
  };
};

export default useTablePersistence;
