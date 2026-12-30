const normalizeCellValue = (value: TableRowData[string]): string =>
  typeof value === "string" || typeof value === "number"
    ? String(value).toLowerCase()
    : "";

const matchesFilter = (
  row: TableRowData,
  { id, type }: FilterableHeader,
  activeFilters: ActiveTableFilters
): boolean => {
  const filterValue = activeFilters[id];

  if (filterValue === undefined) {
    return true;
  }

  const normalizedRowValue = normalizeCellValue(row[id]);

  if (type === "checkbox") {
    if (!Array.isArray(filterValue) || filterValue.length === 0) {
      return true;
    }

    return filterValue.some((value) => normalizedRowValue === value.toLowerCase());
  }

  if (type === "radio") {
    if (typeof filterValue !== "string") {
      return true;
    }

    return normalizedRowValue === filterValue.toLowerCase();
  }

  if (typeof filterValue !== "string") {
    return true;
  }

  return normalizedRowValue.includes(filterValue.toLowerCase());
};

const applyFilters = (
  data: TableRowData[],
  activeFilters: ActiveTableFilters,
  validFilterableHeaders: FilterableHeader[]
): TableRowData[] => {
  if (Object.keys(activeFilters).length === 0 || validFilterableHeaders.length === 0) {
    return data;
  }

  return data.filter((row) =>
    validFilterableHeaders.every((header) => matchesFilter(row, header, activeFilters))
  );
};

export default applyFilters;
