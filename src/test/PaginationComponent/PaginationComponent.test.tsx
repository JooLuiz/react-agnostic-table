import { render, screen } from "@testing-library/react";

import { PaginationComponent } from "../../components/PaginationComponent/PaginationComponent";

describe("PaginationComponent base rendering", () => {
  it("renders base pagination controls and page buttons", () => {
    render(
      <PaginationComponent
        currentPage={2}
        totalPages={5}
        onPageChange={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "First Page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous Page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next Page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Last Page" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 3" })).toBeInTheDocument();
  });

  it("disables First and Previous on first page", () => {
    render(
      <PaginationComponent
        currentPage={1}
        totalPages={5}
        onPageChange={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "First Page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous Page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next Page" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Last Page" })).not.toBeDisabled();
  });

  it("disables Next and Last on last page", () => {
    render(
      <PaginationComponent
        currentPage={5}
        totalPages={5}
        onPageChange={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Next Page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Last Page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "First Page" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous Page" })).not.toBeDisabled();
  });

  it("marks active page button with aria-current and active class", () => {
    render(
      <PaginationComponent
        currentPage={3}
        totalPages={6}
        onPageChange={jest.fn()}
      />
    );

    const activePage = screen.getByRole("button", { name: "Page 3" });
    const nonActivePage = screen.getByRole("button", { name: "Page 2" });

    expect(activePage).toHaveAttribute("aria-current", "page");
    expect(activePage).toHaveClass("paginationButtonCurrentPage");
    expect(nonActivePage).not.toHaveAttribute("aria-current");
  });
});

describe("PaginationComponent hideOnSinglePage", () => {
  it("renders nothing for a single page when enabled", () => {
    const { container } = render(
      <PaginationComponent
        currentPage={1}
        totalPages={1}
        onPageChange={jest.fn()}
        hideOnSinglePage
      />
    );

    expect(container.firstChild).toBeNull();
    expect(document.querySelector(".pagination-wrapper")).not.toBeInTheDocument();
  });

  it("renders nothing for zero pages when enabled", () => {
    const { container } = render(
      <PaginationComponent
        currentPage={0}
        totalPages={0}
        onPageChange={jest.fn()}
        hideOnSinglePage
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders controls for a single page without the flag", () => {
    render(
      <PaginationComponent
        currentPage={1}
        totalPages={1}
        onPageChange={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "First Page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
  });

  it("renders controls for a single page when the flag is false", () => {
    render(
      <PaginationComponent
        currentPage={1}
        totalPages={1}
        onPageChange={jest.fn()}
        hideOnSinglePage={false}
      />
    );

    expect(document.querySelector(".pagination-wrapper")).toBeInTheDocument();
  });

  it("renders controls for two pages when enabled", () => {
    render(
      <PaginationComponent
        currentPage={1}
        totalPages={2}
        onPageChange={jest.fn()}
        hideOnSinglePage
      />
    );

    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
  });

  it("renders controls when the current page is out of range", () => {
    render(
      <PaginationComponent
        currentPage={3}
        totalPages={1}
        onPageChange={jest.fn()}
        hideOnSinglePage
      />
    );

    expect(document.querySelector(".pagination-wrapper")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
  });
});
