import { render, screen } from "@testing-library/react";

import { PaginationComponent } from "../../components/PaginationComponent/PaginationComponent";

const getPageButtons = () => screen.queryAllByRole("button", { name: /^Page \d+$/ });

const toPageNumber = (button: HTMLElement) =>
  Number((button.getAttribute("aria-label") ?? "").replace("Page ", ""));

const getMarkedPages = () =>
  getPageButtons()
    .filter((button) => button.getAttribute("data-narrow-hidden") === "true")
    .map(toPageNumber);

const NAV_LABELS = ["First Page", "Previous Page", "Next Page", "Last Page"];

describe("PaginationComponent narrow window", () => {
  it.each([
    [1, [4, 5]],
    [2, [4, 5]],
    [5, [3, 7]],
    [9, [6, 7]],
    [10, [6, 7]],
  ])("marks pages outside the narrow window on page %i of 10", (page, marked) => {
    render(
      <PaginationComponent currentPage={page} totalPages={10} onPageChange={jest.fn()} />
    );

    expect(getMarkedPages()).toEqual(marked);

    getPageButtons()
      .filter((button) => !marked.includes(toPageNumber(button)))
      .forEach((button) => {
        expect(button).not.toHaveAttribute("data-narrow-hidden");
      });
  });

  it("marks no page when there are 3 pages or fewer", () => {
    render(
      <PaginationComponent currentPage={2} totalPages={3} onPageChange={jest.fn()} />
    );

    expect(getPageButtons()).toHaveLength(3);
    getPageButtons().forEach((button) => {
      expect(button).not.toHaveAttribute("data-narrow-hidden");
    });
  });

  it.each([1, 5, 10])("never marks navigation buttons on page %i of 10", (page) => {
    render(
      <PaginationComponent currentPage={page} totalPages={10} onPageChange={jest.fn()} />
    );

    NAV_LABELS.forEach((label) => {
      expect(screen.getByRole("button", { name: label })).not.toHaveAttribute(
        "data-narrow-hidden"
      );
    });
  });
});
