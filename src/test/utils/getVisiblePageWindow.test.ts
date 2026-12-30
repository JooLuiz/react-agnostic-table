import getVisiblePageWindow from "../../utils/getVisiblePageWindow";

describe("getVisiblePageWindow", () => {
  it.each([
    [1, { start: 1, end: 3 }],
    [5, { start: 4, end: 6 }],
    [10, { start: 8, end: 10 }],
  ])("returns a 3-page window for page %i of 10", (page, expected) => {
    expect(getVisiblePageWindow(page, 10, 3)).toEqual(expected);
  });

  it.each([
    [1, { start: 1, end: 5 }],
    [2, { start: 1, end: 5 }],
    [5, { start: 3, end: 7 }],
    [9, { start: 6, end: 10 }],
    [10, { start: 6, end: 10 }],
  ])("returns a 5-page window for page %i of 10", (page, expected) => {
    expect(getVisiblePageWindow(page, 10, 5)).toEqual(expected);
  });

  it("returns every page when totalPages is not greater than size", () => {
    expect(getVisiblePageWindow(2, 3, 5)).toEqual({ start: 1, end: 3 });
    expect(getVisiblePageWindow(1, 2, 3)).toEqual({ start: 1, end: 2 });
  });

  it("clamps currentPage when it is greater than totalPages", () => {
    expect(getVisiblePageWindow(10, 5, 5)).toEqual({ start: 1, end: 5 });
  });

  it("returns a single page when totalPages is 1", () => {
    expect(getVisiblePageWindow(1, 1, 3)).toEqual({ start: 1, end: 1 });
    expect(getVisiblePageWindow(1, 1, 5)).toEqual({ start: 1, end: 1 });
  });

  it("returns an empty window when totalPages is 0", () => {
    expect(getVisiblePageWindow(1, 0, 5)).toEqual({ start: 1, end: 0 });
  });

  it("keeps the 3-page window inside the 5-page window", () => {
    for (let page = 1; page <= 10; page++) {
      const narrow = getVisiblePageWindow(page, 10, 3);
      const wide = getVisiblePageWindow(page, 10, 5);

      expect(narrow.start).toBeGreaterThanOrEqual(wide.start);
      expect(narrow.end).toBeLessThanOrEqual(wide.end);
    }
  });
});
