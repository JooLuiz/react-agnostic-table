import { ALL_SEARCH_KEY } from "./consts";

const applySearch = (
  data: TableRowData[],
  searchTerm: string,
  searchKey: string,
  validSearchableHeaders: string[]
): TableRowData[] => {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  if (normalizedTerm.length === 0 || validSearchableHeaders.length === 0) {
    return data;
  }

  const targetSearchKeys =
    searchKey === ALL_SEARCH_KEY || !validSearchableHeaders.includes(searchKey)
      ? validSearchableHeaders
      : [searchKey];

  return data.filter((row) =>
    targetSearchKeys.some((headerKey) => {
      const value = row[headerKey];

      if (typeof value === "string" || typeof value === "number") {
        return String(value).toLowerCase().includes(normalizedTerm);
      }

      return false;
    })
  );
};

export default applySearch;
