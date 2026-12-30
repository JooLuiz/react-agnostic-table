import styles from "./TableComponent.module.css";

import SearchComponent from "../SearchComponent";
import FilterComponent from "../FilterComponent";

type TableTopControlsProps = {
  headers: Record<string, string>;
  data: TableRowData[];
  showSearchInput: boolean;
  showFilterInput: boolean;
  showExportButton: boolean;
  validSearchableHeaders: string[];
  searchTerm: string;
  searchKey: string;
  onSearchChange: (term: string, key: string) => void;
  searchAllFieldsLabel?: string;
  validFilterableHeaders: FilterableHeader[];
  filterLocation: Locations;
  activeFilters: ActiveTableFilters;
  onFilterApply: (filters: ActiveTableFilters) => void;
  applyFilterLabel?: string;
  cancelFilterLabel?: string;
  filterTitle?: string;
  exportButtonLabel: string;
  onExport: () => void;
};

const TableTopControls = ({
  headers,
  data,
  showSearchInput,
  showFilterInput,
  showExportButton,
  validSearchableHeaders,
  searchTerm,
  searchKey,
  onSearchChange,
  searchAllFieldsLabel,
  validFilterableHeaders,
  filterLocation,
  activeFilters,
  onFilterApply,
  applyFilterLabel,
  cancelFilterLabel,
  filterTitle,
  exportButtonLabel,
  onExport,
}: TableTopControlsProps) => (
  <div className={styles.topControlsContainer}>
    {(showSearchInput || showFilterInput) && (
      <div className={styles.searchAndFilterWrapper}>
        {showSearchInput && (
          <SearchComponent
            headers={headers}
            validSearchableHeaders={validSearchableHeaders}
            searchTerm={searchTerm}
            searchKey={searchKey}
            onSearchChange={onSearchChange}
            searchAllFieldsLabel={searchAllFieldsLabel}
          />
        )}

        {showFilterInput && (
          <FilterComponent
            headers={headers}
            data={data}
            filterableHeaders={validFilterableHeaders}
            location={filterLocation}
            appliedFilters={activeFilters}
            onApply={onFilterApply}
            applyFilterLabel={applyFilterLabel}
            cancelFilterLabel={cancelFilterLabel}
            title={filterTitle}
          />
        )}
      </div>
    )}

    {showExportButton && (
      <button type="button" className={styles.exportButton} onClick={onExport}>
        {exportButtonLabel}
      </button>
    )}
  </div>
);

export { TableTopControls };
