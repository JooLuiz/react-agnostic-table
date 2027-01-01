# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/)
and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased] - yyyy-mm-dd

## [1.1.2] - 2026-December-30

### Fixed

- Wide tables now scroll horizontally inside the table wrapper instead of clipping columns; the wrapper is a focusable, labelled region.
- Top controls (search, filter, export) stack and pagination shows 3 page buttons when the table's content width (inside its padding) is 640px or less (CSS container queries).

### Added

- Playwright visual test suite (`npm run test:visual`) at 360, 768 and 1280px, run in CI by a new `visual` job.
- Responsive docs page (`#/docs/responsive`).
- `persistence` prop on `TableComponent`: opt-in persistence of page, sorting, search and filters in `localStorage` / `sessionStorage` (`storageKey`, `sources`, `features`, `syncOnChange`); external modes are never persisted.
- Persistence docs page (`#/docs/persistence`).
- `hideOnSinglePage` option on `PaginationComponent` and `TableComponent` (`pagination.hideOnSinglePage`, default `false`): hides the pagination controls when there is only one page.

## [1.1.1] - 2026-April-03

### Fixed

- Fixed package.json configs to guarantee package completion.

## [1.1.0] - 2026-April-03

### Added

- CSV export support in `TableComponent` through a new `export` config (`show`, `exportLabel`, and `onExport`); default behavior downloads the currently processed table data while allowing custom export handlers.
- New `test:coverage` npm command to run Jest coverage with both detailed per-file output and total coverage summary percentages.

## [1.0.0] - 2026-Mar-23

### Added

- Complete unit test suite covering `TableComponent`, `FilterComponent`, `SearchComponent`, `PaginationComponent`, and all utility functions.
- Pre-commit validation hooks (Husky + lint-staged) that run linting, type-checking, and the full test suite before each commit.
- GitHub Actions PR validation workflow that runs lint, type-check, and tests on every pull request.
- ESLint configuration for TypeScript and React.
- Filter feature in `TableComponent` with support for `input`, `date`, `datetime`, `checkbox`, and `radio` filter types; includes sidebar and dialog modal layouts driven by a `location` prop.
- `FilterComponent` exported publicly alongside `TableComponent` and `SearchComponent`.
- Search functionality in `TableComponent` with support for both internal and external searching modes.
- Custom theming capabilities with three predefined color palettes: `classic`, `modernDark`, and `softEarth`.
- Sorting logic in `TableComponent` supporting both internal and external sorting.

## [0.0.1] - 2025-Aug-28

### Added

- Package Initial Configuration.
