import { fireEvent, render, screen } from "@testing-library/react";

import { TableComponent } from "../../components/TableComponent/TableComponent";

const rows = [
  { name: "Ana", city: "Porto" },
  { name: "Bruno", city: "Lisbon" },
];

const tableHeaders = { name: "Name", city: "City" };

describe("TableComponent responsive wrapper", () => {
  it("labels the scroll region with the title and makes it focusable", () => {
    render(<TableComponent headers={tableHeaders} data={rows} title="My title" />);

    expect(screen.getByRole("region", { name: "My title" })).toHaveAttribute("tabindex", "0");
  });

  it("falls back to the 'Table' label without a title", () => {
    render(<TableComponent headers={tableHeaders} data={rows} />);

    expect(screen.getByRole("region", { name: "Table" })).toHaveAttribute("tabindex", "0");
  });

  it("falls back to the 'Table' label with an empty title", () => {
    render(<TableComponent headers={tableHeaders} data={rows} title="" />);

    expect(screen.getByRole("region", { name: "Table" })).toBeInTheDocument();
  });

  it("keeps the container and wrapper class names", () => {
    const { container } = render(<TableComponent headers={tableHeaders} data={rows} />);

    expect(container.firstChild).toHaveClass("table-container", "tableContainer");
    expect(screen.getByRole("region", { name: "Table" })).toHaveClass(
      "table-wrapper",
      "tableWrapper"
    );
  });
});

describe("TableComponent top controls", () => {
  it("renders search, filter and export through the top controls", () => {
    const onExport = jest.fn();

    render(
      <TableComponent
        headers={tableHeaders}
        data={rows}
        search={{ show: true, searchableHeaders: ["name", "city"] }}
        filter={{ show: true, filterableHeaders: [{ id: "city", type: "input" }] }}
        export={{ show: true, onExport }}
      />
    );

    expect(screen.getByRole("button", { name: "Open filters" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "bru" } });
    expect(screen.queryByText("Ana")).not.toBeInTheDocument();
    expect(screen.getByText("Bruno")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(onExport).toHaveBeenCalledWith([{ name: "Bruno", city: "Lisbon" }]);
  });

  it("renders no top controls when all of them are disabled", () => {
    render(<TableComponent headers={tableHeaders} data={rows} />);

    expect(screen.queryByLabelText("Search term")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open filters" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Download" })).not.toBeInTheDocument();
  });
});
