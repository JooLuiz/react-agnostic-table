const pruneActiveFilters = (
  currentFilters: ActiveTableFilters,
  validFilterableHeaders: FilterableHeader[]
): ActiveTableFilters => {
  const validFilterIds = new Set(validFilterableHeaders.map(({ id }) => id));
  let hasChanges = false;

  const nextFilters = Object.entries(currentFilters).reduce<ActiveTableFilters>(
    (acc, [key, value]) => {
      if (validFilterIds.has(key)) {
        acc[key] = value;
      } else {
        hasChanges = true;
      }

      return acc;
    },
    {}
  );

  // Returning the same reference avoids a state update loop in the caller's effect.
  return hasChanges ? nextFilters : currentFilters;
};

export default pruneActiveFilters;
