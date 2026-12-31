import { fireEvent, render, screen, within } from "@testing-library/react";

import { TableComponent } from "../../components/TableComponent/TableComponent";
import { ALL_SEARCH_KEY } from "../../utils/consts";
import {
  clearStorages,
  clickPage,
  expectActivePage,
  headers,
  PersistedTable,
  readEntry,
  renderTable,
  rows,
  seed,
} from "./persistenceFixtures";

const clickNameHeader = () => fireEvent.click(screen.getByRole("button", { name: /name/i }));

const applyGroupFilter = (group: string) => {
  fireEvent.click(screen.getByRole("button", { name: /open filters/i }));
  const dialog = screen.getByRole("dialog", { name: /table filters/i });
  fireEvent.click(within(dialog).getByRole("checkbox", { name: group }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Apply" }));
};

const throwError = () => {
  throw new Error("blocked");
};

describe("TableComponent persistence sync", () => {
  beforeEach(clearStorages);

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("writes the page after a page change", () => {
    renderTable();
    clickPage(2);

    expect(readEntry()).toMatchObject({ v: 1, page: 2 });
  });

  it("writes the sort and the page reset after a header click", () => {
    renderTable();
    clickPage(2);
    clickNameHeader();

    expect(readEntry()).toMatchObject({ page: 1, sort: { key: "name", direction: "asc" } });
  });

  it("writes the search term and column", () => {
    renderTable();
    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "Ana" } });

    expect(readEntry().search).toEqual({ term: "Ana", key: ALL_SEARCH_KEY });
  });

  it("writes applied filters", () => {
    renderTable();
    applyGroupFilter("A");

    expect(readEntry().filters).toEqual({ group: ["A"] });
  });

  it("writes only to the first source", () => {
    renderTable({ persistence: { storageKey: "t", sources: ["sessionStorage", "localStorage"] } });
    clickPage(2);

    expect(readEntry(sessionStorage).page).toBe(2);
    expect(readEntry(localStorage)).toBeNull();
  });

  it("does not write with syncOnChange false but still hydrates", () => {
    seed({ page: 2 });
    const setItem = jest.spyOn(Storage.prototype, "setItem");
    renderTable({ persistence: { storageKey: "t", syncOnChange: false } });

    expectActivePage(2);
    clickPage(3);
    clickNameHeader();

    expect(setItem).not.toHaveBeenCalled();
    expect(readEntry().page).toBe(2);
  });

  it("neither reads nor writes a disabled feature", () => {
    seed({ search: { term: "Ana", key: "name" } });
    renderTable({ persistence: { storageKey: "t", features: { search: false } } });

    expect(screen.getByLabelText("Search term")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "Bruno" } });

    expect(readEntry()).not.toHaveProperty("search");
  });

  it("ignores external pagination", () => {
    seed({ page: 3 });
    const onChange = jest.fn();
    renderTable({ pagination: { pageSize: 2, isExternal: true, currentPage: 1, onChange } });

    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(readEntry()).not.toHaveProperty("page");
  });

  it("ignores external sorting", () => {
    seed({ sort: { key: "name", direction: "desc" } });
    renderTable({ sorting: { sortableHeaders: ["name"], isExternal: true } });

    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("aria-sort", "none");
    clickNameHeader();

    expect(readEntry()).not.toHaveProperty("sort");
  });

  it("ignores external search", () => {
    seed({ search: { term: "Ana", key: "name" } });
    renderTable({ search: { show: true, searchableHeaders: ["name"], isExternal: true } });

    expect(screen.getByLabelText("Search term")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "x" } });

    expect(readEntry()).not.toHaveProperty("search");
  });

  it("keeps two tables with different keys isolated", () => {
    seed({ page: 2 }, localStorage, "a");
    seed({ page: 3 }, localStorage, "b");
    const { container } = render(
      <>
        <div data-testid="table-a">
          <PersistedTable persistence={{ storageKey: "a" }} />
        </div>
        <div data-testid="table-b">
          <PersistedTable persistence={{ storageKey: "b" }} />
        </div>
      </>
    );
    const tableA = within(container).getByTestId("table-a");
    const tableB = within(container).getByTestId("table-b");

    expectActivePage(2, tableA);
    expectActivePage(3, tableB);

    fireEvent.click(within(tableA).getByRole("button", { name: "Page 1" }));

    expect(readEntry(localStorage, "a").page).toBe(1);
    expect(readEntry(localStorage, "b").page).toBe(3);
  });

  it("renders and stays interactive when storage throws", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(throwError);
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(throwError);
    renderTable();

    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(() => clickPage(2)).not.toThrow();
    expectActivePage(2);
  });

  it("does nothing with empty sources", () => {
    const setItem = jest.spyOn(Storage.prototype, "setItem");
    renderTable({ persistence: { storageKey: "t", sources: [] } });
    clickPage(2);

    expectActivePage(2);
    expect(setItem).not.toHaveBeenCalled();
  });

  it("never touches storage without the persistence prop", () => {
    const getItem = jest.spyOn(Storage.prototype, "getItem");
    const setItem = jest.spyOn(Storage.prototype, "setItem");
    render(<TableComponent headers={headers} data={rows} pagination={{ pageSize: 2 }} />);
    clickPage(2);

    expect(getItem).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
  });
});
