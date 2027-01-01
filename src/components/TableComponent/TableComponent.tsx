import { useEffect, useMemo } from "react";

import styles from "./TableComponent.module.css";
import themes from "../../themes/themes.module.css";

import PaginationComponent from "../PaginationComponent";
import { TableTopControls } from "./TableTopControls";

import renderHeaders from "../../utils/renderHeaders";
import renderBody from "../../utils/renderBody";
import calculateTotalPages from "../../utils/calculateTotalPages";
import getCurrentPageContent from "../../utils/getCurrentPageContent";
import sortData from "../../utils/sortData";
import getValidHeaders from "../../utils/getValidHeaders";
import applyFilters from "../../utils/applyFilters";
import applySearch from "../../utils/applySearch";
import pruneActiveFilters from "../../utils/pruneActiveFilters";
import { ALL_SEARCH_KEY } from "../../utils/consts";
import exportToCsv from "../../utils/exportToCsv";
import useTablePersistence from "../../hooks/useTablePersistence";
import useClampedPage from "../../hooks/useClampedPage";

const TableComponent = ({
  data,
  headers,
  title,
  pagination = {},
  sorting = {},
  search = {},
  filter = {},
  export: exportConfig = {},
  styling = {},
  persistence,
}: TableComponentProps) => {
  const {
    pageSize = 10,
    currentPage: paramCurrentPage = 1,
    location: paginationLocation,
    hideOnSinglePage = false,
    isExternal: isExternalPagination = false,
    onChange: onPaginationChange,
  } = pagination;

  const {
    sortableHeaders,
    isExternal: isExternalSorting = false,
    onSort: onSortingCallback,
  } = sorting;

  const {
    show: showSearchInput = false,
    searchableHeaders,
    isExternal: isExternalSearch = false,
    onSearch: onSearchCallback,
    searchAllFieldsLabel,
  } = search;

  const {
    show: showFilterInput = false,
    location: filterLocation = "center",
    filterableHeaders = [],
    onFilter: onFilterCallback,
    applyFilterLabel,
    cancelFilterLabel,
    title: filterTitle
  } = filter;

  const {
    show: showExportButton = false,
    onExport: onExportCallback,
    exportLabel,
    fileName,
  } = exportConfig;

  const {
    containerClassNames,
    titleClassNames,
    colorPalette = "classic",
  } = styling;

  const {
    currentPage, setCurrentPage, sortConfig, setSortConfig, searchTerm, setSearchTerm,
    searchKey, setSearchKey, activeFilters, setActiveFilters, persistsPage,
  } = useTablePersistence({
    persistence, headers, sortableHeaders, initialPage: Math.max(paramCurrentPage, 1),
    isExternalPagination, isExternalSorting, isExternalSearch, showSearchInput, showFilterInput,
  });

  const validSortableHeaders = useMemo(() => {
    return getValidHeaders(headers, sortableHeaders);
  }, [headers, sortableHeaders]);

  const validSearchableHeaders = useMemo(() => {
    return getValidHeaders(headers, searchableHeaders);
  }, [headers, searchableHeaders]);

  const validFilterableHeaders = useMemo(() => {
    const requestedFilterHeaders = filterableHeaders.map(({ id }) => id);
    const validFilterHeaderIds = getValidHeaders(headers, requestedFilterHeaders);

    return filterableHeaders.filter(({ id }) => validFilterHeaderIds.includes(id));
  }, [filterableHeaders, headers]);

  const handleSort = (key: string) => {
    if (!validSortableHeaders.includes(key)) {
      return;
    }

    let direction: SortDirection | null = "asc";

    if (sortConfig && sortConfig.key === key) {
      if (sortConfig.direction === "asc") {
        direction = "desc";
      } else if (sortConfig.direction === "desc") {
        direction = null;
      }
    }

    const newConfig = direction ? { key, direction } : null;
    setSortConfig(newConfig);
    setCurrentPage(1);

    if (onSortingCallback) {
      onSortingCallback(key, direction);
    }
  };

  const handleSearchChange = (term: string, key: string) => {
    setSearchTerm(term);
    setSearchKey(key);
    setCurrentPage(1);
  };

  const handleFilterApply = (filters: ActiveTableFilters) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  };

  const processedData = useMemo(() => {
    const filterProcessedData = applyFilters(data, activeFilters, validFilterableHeaders);
    const searchProcessedData = isExternalSearch
      ? filterProcessedData
      : applySearch(filterProcessedData, searchTerm, searchKey, validSearchableHeaders);

    if (isExternalSorting || !sortConfig) {
      return searchProcessedData;
    }

    const decoratedData = searchProcessedData.map((row, index) => ({
      row,
      index,
    }));

    const sortedData = sortData(decoratedData, sortConfig);

    return sortedData.map((entry) => entry.row);
  }, [
    activeFilters,
    data,
    isExternalSearch,
    isExternalSorting,
    searchKey,
    searchTerm,
    sortConfig,
    validFilterableHeaders,
    validSearchableHeaders,
  ]);

  const totalPages = calculateTotalPages(processedData.length, pageSize);
  const displayedPage = useClampedPage(
    currentPage, setCurrentPage, totalPages, data.length, persistsPage
  );

  useEffect(() => {
    if (isExternalPagination) {
      setCurrentPage(paramCurrentPage);
    }
  }, [paramCurrentPage, isExternalPagination]);

  useEffect(() => {
    if (onPaginationChange) {
      onPaginationChange(displayedPage);
    }
  }, [displayedPage, onPaginationChange]);

  useEffect(() => {
    if (searchKey !== ALL_SEARCH_KEY && !validSearchableHeaders.includes(searchKey)) {
      setSearchKey(ALL_SEARCH_KEY);
    }
  }, [searchKey, validSearchableHeaders]);

  useEffect(() => {
    setActiveFilters((currentFilters) =>
      pruneActiveFilters(currentFilters, validFilterableHeaders)
    );
  }, [validFilterableHeaders]);

  useEffect(() => {
    if (onSearchCallback) {
      onSearchCallback(searchTerm, searchKey);
    }
  }, [onSearchCallback, searchKey, searchTerm]);

  useEffect(() => {
    if (onFilterCallback) {
      onFilterCallback(activeFilters);
    }
  }, [activeFilters, onFilterCallback]);

  const paginatedData = useMemo(() => {
    return getCurrentPageContent(processedData, pageSize, displayedPage);
  }, [processedData, pageSize, displayedPage]);

  const handleExport = () => {
    if (onExportCallback) {
      onExportCallback(processedData);
      return;
    }

    exportToCsv(processedData, headers, fileName);
  };

  const exportButtonLabel = exportLabel?.trim() || "Download";
  const shouldRenderTopControls = showSearchInput || showFilterInput || showExportButton;

  return (
    <div
      className={`table-container ${styles.tableContainer} ${themes.tableThemes} ${containerClassNames}`}
      data-theme={colorPalette}
    >
      {title && (
        <div className={`table-title ${styles.tableTitle} ${titleClassNames}`}>
          {title}
        </div>
      )}
      {shouldRenderTopControls && (
        <TableTopControls
          headers={headers}
          data={data}
          showSearchInput={showSearchInput}
          showFilterInput={showFilterInput}
          showExportButton={showExportButton}
          validSearchableHeaders={validSearchableHeaders}
          searchTerm={searchTerm}
          searchKey={searchKey}
          onSearchChange={handleSearchChange}
          searchAllFieldsLabel={searchAllFieldsLabel}
          validFilterableHeaders={validFilterableHeaders}
          filterLocation={filterLocation}
          activeFilters={activeFilters}
          onFilterApply={handleFilterApply}
          applyFilterLabel={applyFilterLabel}
          cancelFilterLabel={cancelFilterLabel}
          filterTitle={filterTitle}
          exportButtonLabel={exportButtonLabel}
          onExport={handleExport}
        />
      )}
      <div
        className={`table-wrapper ${styles.tableWrapper}`}
        role="region"
        tabIndex={0}
        aria-label={title || "Table"}
      >
        <table className={`table-element ${styles.tableElement}`}>
          <thead className={`table-header ${styles.tableHead}`}>
            {renderHeaders(
              headers,
              validSortableHeaders,
              sortConfig,
              handleSort,
              styles
            )}
          </thead>
          <tbody className="table-body">
            {renderBody(headers, paginatedData, styles)}
          </tbody>
        </table>
      </div>
      {
        !isExternalPagination && (
          <PaginationComponent
            currentPage={displayedPage ?? 0}
            totalPages={totalPages}
            paginationLocation={paginationLocation}
            hideOnSinglePage={hideOnSinglePage}
            onPageChange={setCurrentPage}
          />
        )
      }
    </div>
  );
};

export { TableComponent };
