import { fireEvent, render, screen } from "@testing-library/react";

import { TableComponent } from "../../components/TableComponent/TableComponent";

const headers = { name: "Name", group: "Group", city: "City" };

const rows = [
  { name: "Ana", group: "A", city: "Porto" },
  { name: "Bruno", group: "B", city: "Lisbon" },
  { name: "Carla", group: "A", city: "Coimbra" },
  { name: "Davi", group: "B", city: "Aveiro" },
  { name: "Elisa", group: "A", city: "Braga" },
  { name: "Fabio", group: "B", city: "Faro" },
];

const seed = (entry: Record<string, unknown>, storage: Storage = localStorage, key = "t") =>
  storage.setItem(`rat:${key}`, JSON.stringify({ v: 1, ...entry }));

const readEntry = (storage: Storage = localStorage, key = "t") => {
  const raw = storage.getItem(`rat:${key}`);

  return raw === null ? null : JSON.parse(raw);
};

const PersistedTable = (props: Partial<TableComponentProps>) => (
  <TableComponent
    headers={headers}
    data={rows}
    pagination={{ pageSize: 2 }}
    sorting={{ sortableHeaders: ["name"] }}
    search={{ show: true, searchableHeaders: ["name", "city"] }}
    filter={{ show: true, filterableHeaders: [{ id: "group", type: "checkbox" }] }}
    persistence={{ storageKey: "t" }}
    {...props}
  />
);

const renderTable = (props: Partial<TableComponentProps> = {}) =>
  render(<PersistedTable {...props} />);

const expectActivePage = (page: number, container: HTMLElement = document.body) => {
  const pageButton = container.querySelector(`[aria-label="Page ${page}"]`);

  expect(pageButton).toHaveAttribute("aria-current", "page");
};

const clickPage = (page: number) =>
  fireEvent.click(screen.getByRole("button", { name: `Page ${page}` }));

const clearStorages = () => {
  localStorage.clear();
  sessionStorage.clear();
};

export {
  clearStorages,
  clickPage,
  expectActivePage,
  headers,
  PersistedTable,
  readEntry,
  renderTable,
  rows,
  seed,
};
