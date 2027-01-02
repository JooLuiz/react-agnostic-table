type PersistedFeatures = {
  pagination: boolean;
  sorting: boolean;
  search: boolean;
  filters: boolean;
};

type ExternalModes = {
  pagination: boolean;
  sorting: boolean;
  search: boolean;
};

const getPersistedFeatures = (
  persistence: TablePersistenceConfig | undefined,
  external: ExternalModes
): PersistedFeatures => {
  const enabled =
    !!persistence &&
    typeof persistence.storageKey === "string" &&
    persistence.storageKey.length > 0;
  const features = persistence?.features ?? {};

  return {
    pagination: enabled && features.pagination !== false && !external.pagination,
    sorting: enabled && features.sorting !== false && !external.sorting,
    search: enabled && features.search !== false && !external.search,
    filters: enabled && features.filters !== false,
  };
};

export type { PersistedFeatures };
export default getPersistedFeatures;
