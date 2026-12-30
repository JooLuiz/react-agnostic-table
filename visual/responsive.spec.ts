import { expect, test, type Locator, type Page } from "@playwright/test";

const RESPONSIVE_PAGE = "/react-agnostic-table/#/docs/responsive";
const MOBILE = "mobile-360";
const DESKTOP = "desktop-1280";
const TOLERANCE = 1;

type Box = { x: number; y: number; width: number; height: number };

const getBox = async (locator: Locator): Promise<Box> => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected element to be rendered with a bounding box");
  }

  return box;
};

const getTopControls = (page: Page): Locator[] => {
  const container = page.locator(".table-container");

  return [
    container.locator('input[aria-label="Search term"]'),
    container.locator('button[aria-haspopup="listbox"]'),
    container.locator('button[aria-label="Open filters"]'),
    container.getByRole("button", { name: "Download" }),
  ];
};

const getPageButtons = (page: Page) => page.getByRole("button", { name: /^Page \d+$/ });

test.beforeEach(async ({ page }) => {
  await page.goto(RESPONSIVE_PAGE);
  await page.locator(".table-container").waitFor();
});

// Each test overwrites its viewport's screenshot, so the last test in this file decides
// what is kept: tests that change the page state (such as opening a modal) come first.
test.afterEach(async ({ page }, testInfo) => {
  await page.screenshot({
    path: `visual-results/responsive-${testInfo.project.name}.png`,
    fullPage: true,
  });
});

test("the filter modal overlay covers the viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== MOBILE, "Guards the container query against clipping the modal");

  await page.getByRole("button", { name: "Open filters" }).click();

  const overlay = page.getByRole("dialog", { name: "Table filters" }).locator("xpath=..");
  const overlayBox = await getBox(overlay);
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);

  expect(overlayBox.x).toBeLessThanOrEqual(TOLERANCE);
  expect(overlayBox.width).toBeGreaterThanOrEqual(viewportWidth - TOLERANCE);
});

test("the document has no horizontal overflow", async ({ page }) => {
  const hasNoOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
  );

  expect(hasNoOverflow).toBe(true);
});

test("the table wrapper scrolls horizontally to the last column", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== MOBILE, "Only the narrow viewport overflows");

  const wrapper = page.locator(".table-wrapper");
  const isScrollable = await wrapper.evaluate((element) => element.scrollWidth > element.clientWidth);
  expect(isScrollable).toBe(true);

  await wrapper.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });

  const wrapperBox = await getBox(wrapper);
  const lastHeaderBox = await getBox(wrapper.locator("th").last());

  expect(lastHeaderBox.x).toBeGreaterThanOrEqual(wrapperBox.x - TOLERANCE);
  expect(lastHeaderBox.x + lastHeaderBox.width).toBeLessThanOrEqual(
    wrapperBox.x + wrapperBox.width + TOLERANCE
  );
});

test("the top controls stay inside the table container", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== MOBILE, "Checks the stacked layout");

  const containerBox = await getBox(page.locator(".table-container"));

  for (const control of getTopControls(page)) {
    const box = await getBox(control);

    expect(box.x).toBeGreaterThanOrEqual(containerBox.x - TOLERANCE);
    expect(box.x + box.width).toBeLessThanOrEqual(containerBox.x + containerBox.width + TOLERANCE);
  }
});

test("the pagination shows 3 page buttons when narrow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== MOBILE, "Checks the narrow window");

  await expect(getPageButtons(page)).toHaveCount(3);
});

test("the pagination shows 5 page buttons when wide", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== DESKTOP, "Checks the wide window");

  await expect(getPageButtons(page)).toHaveCount(5);
});

test("the top controls share one row when wide", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== DESKTOP, "Checks the wide layout");

  const [first, ...rest] = await Promise.all(getTopControls(page).map(getBox));

  rest.forEach((box) => {
    expect(Math.abs(box.y - first.y)).toBeLessThanOrEqual(TOLERANCE);
  });
});

