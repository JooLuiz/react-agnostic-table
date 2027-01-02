type PageWindow = { start: number; end: number };

const getVisiblePageWindow = (
  currentPage: number,
  totalPages: number,
  size: number
): PageWindow => {
  if (totalPages < 1) {
    return { start: 1, end: 0 };
  }

  const clampedPage = Math.min(Math.max(currentPage, 1), totalPages);
  const half = Math.floor((size - 1) / 2);

  let start = Math.max(1, clampedPage - half);
  let end = Math.min(totalPages, clampedPage + half);

  if (end - start < size - 1) {
    if (clampedPage - half < 1) {
      end = Math.min(totalPages, size);
    } else if (clampedPage + half > totalPages) {
      start = Math.max(1, totalPages - size + 1);
    }
  }

  return { start, end };
};

export default getVisiblePageWindow;
