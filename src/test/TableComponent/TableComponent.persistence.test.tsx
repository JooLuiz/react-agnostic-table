import { fireEvent, screen, within } from "@testing-library/react";

import {
  clearStorages,
  expectActivePage,
  PersistedTable,
  readEntry,
  renderTable,
  rows,
  seed,
} from "./persistenceFixtures";

const getFirstBodyCell = () => document.querySelector("tbody td")?.textContent;

const getSearchKeyButton = () =>
  document.querySelector('[aria-haspopup="listbox"]') as HTMLElement;

describe("TableComponent persistence restore", () => {
  beforeEach(clearStorages);

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("restores the stored page on the first render", () => {
    seed({ page: 2 });
    renderTable();

    expectActivePage(2);
    expect(screen.getByText("Carla")).toBeInTheDocument();
  });

  it("prefers the stored page over pagination.currentPage", () => {
    seed({ page: 2 });
    renderTable({ pagination: { pageSize: 2, currentPage: 3 } });

    expectActivePage(2);
  });

  it("uses pagination.currentPage when nothing is stored", () => {
    renderTable({ pagination: { pageSize: 2, currentPage: 2 } });

    expectActivePage(2);
  });

  it("restores a sort on a sortable header", () => {
    seed({ sort: { key: "name", direction: "desc" } });
    renderTable();

    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("aria-sort", "descending");
    expect(getFirstBodyCell()).toBe("Fabio");
  });

  it("ignores a stored sort on an unsortable header", () => {
    seed({ sort: { key: "city", direction: "asc" } });
    renderTable();

    screen.getAllByRole("columnheader").forEach((header) => {
      expect(header).toHaveAttribute("aria-sort", "none");
    });
    expect(getFirstBodyCell()).toBe("Ana");
  });

  it("restores the search term and column", () => {
    seed({ search: { term: "Ana", key: "name" } });
    renderTable();

    expect(screen.getByLabelText("Search term")).toHaveValue("Ana");
    expect(getSearchKeyButton()).toHaveTextContent("Name");
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.queryByText("Carla")).not.toBeInTheDocument();
  });

  it("falls back to All for an unknown stored search column", () => {
    seed({ search: { term: "", key: "unknown" } });
    renderTable();

    expect(getSearchKeyButton()).toHaveTextContent("All");
  });

  it("restores filters as the applied state and the modal draft", () => {
    seed({ filters: { group: ["A"] } });
    renderTable({ pagination: { pageSize: 10 } });

    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.queryByText("Bruno")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open filters/i }));
    const dialog = screen.getByRole("dialog", { name: /table filters/i });
    expect(within(dialog).getByRole("checkbox", { name: "A" })).toBeChecked();
  });

  it("prunes a stored filter on a non-filterable column", () => {
    const onFilter = jest.fn();
    seed({ filters: { city: "Porto" } });
    renderTable({
      filter: { show: true, onFilter, filterableHeaders: [{ id: "group", type: "checkbox" }] },
    });

    expect(onFilter).toHaveBeenLastCalledWith({});
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("Bruno")).toBeInTheDocument();
  });

  it("reads sources in order", () => {
    seed({ page: 2 });
    seed({ page: 3 }, sessionStorage);
    renderTable({ persistence: { storageKey: "t", sources: ["sessionStorage", "localStorage"] } });

    expectActivePage(3);
  });

  it("falls through a corrupt first source", () => {
    localStorage.setItem("rat:t", "{corrupt");
    seed({ page: 3 }, sessionStorage);
    renderTable({ persistence: { storageKey: "t", sources: ["localStorage", "sessionStorage"] } });

    expectActivePage(3);
  });

  it("ignores the stored page when pagination persistence is off", () => {
    seed({ page: 2 });
    renderTable({ persistence: { storageKey: "t", features: { pagination: false } } });

    expectActivePage(1);
  });

  it("clamps an out-of-range stored page", () => {
    const onChange = jest.fn();
    seed({ page: 9 });
    renderTable({ pagination: { pageSize: 2, onChange } });

    expectActivePage(3);
    expect(onChange).toHaveBeenCalledWith(3);
    expect(onChange).not.toHaveBeenCalledWith(9);
    expect(readEntry().page).toBe(3);
  });

  it("keeps the stored page while data is empty", () => {
    seed({ page: 3 });
    const { rerender } = renderTable({ data: [] });

    expect(readEntry().page).toBe(3);

    rerender(<PersistedTable data={rows} />);

    expectActivePage(3);
    expect(readEntry().page).toBe(3);
  });

  it("neither restores nor writes search and filters when their controls are hidden", () => {
    seed({ search: { term: "Ana", key: "name" }, filters: { group: ["A"] } });
    renderTable({
      pagination: { pageSize: 10 },
      search: { show: false, searchableHeaders: ["name", "city"] },
      filter: { show: false, filterableHeaders: [{ id: "group", type: "checkbox" }] },
    });

    rows.forEach(({ name }) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });
    const entry = readEntry();
    expect(entry).not.toHaveProperty("search");
    expect(entry).not.toHaveProperty("filters");
  });

  it("fires onSearch and onFilter with the restored values on mount", () => {
    const onSearch = jest.fn();
    const onFilter = jest.fn();
    seed({ search: { term: "a", key: "city" }, filters: { group: ["B"] } });
    renderTable({
      search: { show: true, searchableHeaders: ["name", "city"], onSearch },
      filter: { show: true, onFilter, filterableHeaders: [{ id: "group", type: "checkbox" }] },
    });

    expect(onSearch).toHaveBeenCalledWith("a", "city");
    expect(onFilter).toHaveBeenCalledWith({ group: ["B"] });
  });
});
