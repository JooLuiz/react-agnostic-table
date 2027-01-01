import styles from "./PaginationComponent.module.css";
import PrettyIcons from "js-pretty-icons"

import getVisiblePageWindow from "../../utils/getVisiblePageWindow";

const WIDE_WINDOW_SIZE = 5;
const NARROW_WINDOW_SIZE = 3;

const PaginationComponent = ({
  totalPages,
  currentPage,
  onPageChange,
  paginationLocation = "center",
  hideOnSinglePage = false,
}: PaginationComponentProps) => {
  // An out-of-range current page keeps the controls visible so the user can navigate back.
  if (hideOnSinglePage && totalPages <= 1 && currentPage <= 1) {
    return null;
  }

  const wide = getVisiblePageWindow(currentPage, totalPages, WIDE_WINDOW_SIZE);
  const narrow = getVisiblePageWindow(currentPage, totalPages, NARROW_WINDOW_SIZE);

  const visiblePages = Array.from(
    { length: Math.max(0, wide.end - wide.start + 1) },
    (_, index) => wide.start + index
  );

  const isNarrowHidden = (page: number) => page < narrow.start || page > narrow.end;

  return (
    <div
      className={`pagination-wrapper 
          ${styles.paginationWrapper}
          ${paginationLocation === "center" &&
        styles.paginationWrapperAlignedCenter
        }
          ${paginationLocation === "right" &&
        styles.paginationWrapperAlignedRight
        }`}
    >
      <div className={`pagination-container ${styles.paginationContainer}`}>
        <button
          aria-label="First Page"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={`pagination-button-first ${styles.paginationButton}`}
        >
          <PrettyIcons icon="double-chevron-left" width={16} height={16} />
        </button>
        <button
          aria-label="Previous Page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`pagination-button-previous ${styles.paginationButton}`}
        >
          <PrettyIcons icon="chevron-left" width={16} height={16} />
        </button>

        {visiblePages.map((page) => (
          <button
            key={page}
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            data-narrow-hidden={isNarrowHidden(page) ? "true" : undefined}
            onClick={() => onPageChange(page)}
            className={`pagination-button-current-page ${styles.paginationButtonPages
              } ${page === currentPage && styles.paginationButtonCurrentPage}`}
          >
            {page}
          </button>
        ))}

        <button
          aria-label="Next Page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`pagination-button-next ${styles.paginationButton}`}
        >
          <PrettyIcons icon="chevron-right" width={16} height={16} />
        </button>
        <button
          aria-label="Last Page"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={`pagination-button-last ${styles.paginationButton}`}
        >
          <PrettyIcons icon="double-chevron-right" width={16} height={16} />
        </button>
      </div>
    </div>
  );
};

export { PaginationComponent };
