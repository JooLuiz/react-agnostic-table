import { fireEvent, render, screen, within } from "@testing-library/react";

import { TableComponent } from "../../components/TableComponent/TableComponent";

const rows = Array.from({ length: 6 }, (_, index) => ({
  name: `Name ${index + 1}`,
  city: `City ${index + 1}`,
}));

describe("TableComponent pagination", () => {
  it("paginates data internally and emits onChange", () => {
    const onChange = jest.fn();

    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, onChange }}
      />
    );

    expect(screen.getByText("Name 1")).toBeInTheDocument();
    expect(screen.queryByText("Name 3")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Page 2" }));

    expect(screen.queryByText("Name 1")).not.toBeInTheDocument();
    expect(screen.getByText("Name 3")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("syncs external pagination with currentPage prop", () => {
    const { rerender } = render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, isExternal: true, currentPage: 2 }}
      />
    );

    expect(screen.getByText("Name 3")).toBeInTheDocument();
    expect(screen.queryByText("Name 1")).not.toBeInTheDocument();

    rerender(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, isExternal: true, currentPage: 3 }}
      />
    );

    expect(screen.getByText("Name 5")).toBeInTheDocument();
    expect(screen.queryByText("Name 3")).not.toBeInTheDocument();
  });

  it("does not break with invalid pagination location", () => {
    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, location: "invalid" as never }}
      />
    );

    const wrapper = document.querySelector(".pagination-wrapper");
    expect(wrapper).toBeInTheDocument();
    expect(wrapper).not.toHaveClass("paginationWrapperAlignedCenter");
    expect(wrapper).not.toHaveClass("paginationWrapperAlignedRight");
  });
});

const getWrapper = () => document.querySelector(".pagination-wrapper");

const groupedRows = Array.from({ length: 6 }, (_, index) => ({
  name: `Name ${index + 1}`,
  group: index % 2 === 0 ? "A" : "B",
}));

const applyGroupFilter = (group: string) => {
  fireEvent.click(screen.getByRole("button", { name: /open filters/i }));
  const dialog = screen.getByRole("dialog", { name: /table filters/i });
  fireEvent.click(within(dialog).getByRole("checkbox", { name: group }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Apply" }));
};

describe("TableComponent pagination hideOnSinglePage", () => {
  afterEach(() => localStorage.clear());

  it("shows controls for a single page by default", () => {
    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 10 }}
      />
    );

    expect(getWrapper()).toBeInTheDocument();
  });

  it("hides controls when data fits in one page", () => {
    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeNull();
    expect(screen.getByText("Name 1")).toBeInTheDocument();
  });

  it("hides controls when data is empty", () => {
    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={[]}
        pagination={{ hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeNull();
  });

  it("shows controls when data grows to several pages", () => {
    const { rerender } = render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows.slice(0, 2)}
        pagination={{ pageSize: 2, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeNull();

    rerender(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 3" })).toBeInTheDocument();
  });

  it("hides controls when search narrows to one page and shows them when cleared", () => {
    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        search={{ show: true, searchableHeaders: ["name", "city"] }}
        pagination={{ pageSize: 2, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "Name 1" } });
    expect(getWrapper()).toBeNull();

    fireEvent.change(screen.getByLabelText("Search term"), { target: { value: "" } });
    expect(getWrapper()).toBeInTheDocument();
  });

  it("hides controls when a filter narrows to one page and shows them when cleared", () => {
    render(
      <TableComponent
        headers={{ name: "Name", group: "Group" }}
        data={groupedRows}
        pagination={{ pageSize: 3, hideOnSinglePage: true }}
        filter={{ show: true, filterableHeaders: [{ id: "group", type: "checkbox" }] }}
      />
    );

    expect(getWrapper()).toBeInTheDocument();

    applyGroupFilter("A");
    expect(getWrapper()).toBeNull();

    applyGroupFilter("A");
    expect(getWrapper()).toBeInTheDocument();
  });

  it("renders no internal pagination in external mode regardless of the flag", () => {
    const { rerender } = render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, isExternal: true, currentPage: 1, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeNull();

    rerender(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, isExternal: true, currentPage: 1, hideOnSinglePage: false }}
      />
    );

    expect(getWrapper()).toBeNull();
  });

  it("keeps emitting onChange when controls are hidden", () => {
    const onChange = jest.fn();

    render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 10, hideOnSinglePage: true, onChange }}
      />
    );

    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  // The page only clamps to the page count when page persistence is on (useClampedPage).
  it("emits onChange when the page clamps while controls are hidden", () => {
    const onChange = jest.fn();
    const persistence = { storageKey: "hide-on-single-page-clamp" };

    const { rerender } = render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, hideOnSinglePage: true, onChange }}
        persistence={persistence}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onChange).toHaveBeenLastCalledWith(3);

    rerender(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows.slice(0, 2)}
        pagination={{ pageSize: 2, hideOnSinglePage: true, onChange }}
        persistence={persistence}
      />
    );

    expect(getWrapper()).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it("keeps controls visible when data shrinks below the current page without persistence", () => {
    const { rerender } = render(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows}
        pagination={{ pageSize: 2, hideOnSinglePage: true }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));

    rerender(
      <TableComponent
        headers={{ name: "Name", city: "City" }}
        data={rows.slice(0, 2)}
        pagination={{ pageSize: 2, hideOnSinglePage: true }}
      />
    );

    expect(getWrapper()).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Page 1" }));
    expect(screen.getByText("Name 1")).toBeInTheDocument();
  });
});
