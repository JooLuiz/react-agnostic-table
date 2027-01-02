import { useEffect } from "react";

// Restored pages may exceed the current page count. Rows that are still loading
// (itemCount 0) must not reset the stored page, so the clamp waits for data.
const useClampedPage = (
  currentPage: number,
  setCurrentPage: (page: number) => void,
  totalPages: number,
  itemCount: number,
  enabled: boolean
): number => {
  const displayedPage =
    enabled && itemCount > 0 ? Math.min(currentPage, totalPages) : currentPage;

  useEffect(() => {
    if (displayedPage !== currentPage) {
      setCurrentPage(displayedPage);
    }
  }, [currentPage, displayedPage, setCurrentPage]);

  return displayedPage;
};

export default useClampedPage;
