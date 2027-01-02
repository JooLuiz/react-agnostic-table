const PERSISTENCE_VERSION = 1;

type PersistedTableState = {
  page?: number;
  sort?: SortConfig;
  search?: { term: string; key: string };
  filters?: ActiveTableFilters;
};

type PlainObject = Record<string, unknown>;

const getPersistenceKey = (storageKey: string) => `rat:${storageKey}`;

const isPlainObject = (value: unknown): value is PlainObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isValidPage = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1;

const parseSort = (value: unknown): SortConfig | undefined => {
  if (!isPlainObject(value) || typeof value.key !== "string") {
    return undefined;
  }

  const { direction } = value;

  if (direction !== "asc" && direction !== "desc") {
    return undefined;
  }

  return { key: value.key, direction };
};

const parseSearch = (value: unknown): PersistedTableState["search"] => {
  if (!isPlainObject(value)) {
    return undefined;
  }

  const { term, key } = value;

  if (typeof term !== "string" || typeof key !== "string") {
    return undefined;
  }

  return { term, key };
};

const parseFilters = (value: unknown): ActiveTableFilters | undefined => {
  if (!isPlainObject(value)) {
    return undefined;
  }

  const entries = Object.entries(value);
  const allValid = entries.every(
    ([, filterValue]) => typeof filterValue === "string" || isStringArray(filterValue)
  );

  if (!allValid) {
    return undefined;
  }

  // Object.fromEntries defines own properties, so a "__proto__" key cannot pollute prototypes.
  return Object.fromEntries(
    entries.map(([id, filterValue]) => [
      id,
      Array.isArray(filterValue) ? filterValue.slice() : filterValue,
    ])
  ) as ActiveTableFilters;
};

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

const parsePersistedTableState = (raw: string | null): PersistedTableState | null => {
  if (raw === null) {
    return null;
  }

  const parsed = parseJson(raw);

  if (!isPlainObject(parsed) || parsed.v !== PERSISTENCE_VERSION) {
    return null;
  }

  const state: PersistedTableState = {};
  const sort = parseSort(parsed.sort);
  const search = parseSearch(parsed.search);
  const filters = parseFilters(parsed.filters);

  if (isValidPage(parsed.page)) {
    state.page = parsed.page;
  }

  if (sort) {
    state.sort = sort;
  }

  if (search) {
    state.search = search;
  }

  if (filters) {
    state.filters = filters;
  }

  return state;
};

const serializePersistedTableState = (state: PersistedTableState): string =>
  JSON.stringify({ v: PERSISTENCE_VERSION, ...state });

export type { PersistedTableState };
export {
  PERSISTENCE_VERSION,
  getPersistenceKey,
  parsePersistedTableState,
  serializePersistedTableState,
};
