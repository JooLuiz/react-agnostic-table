# react-agnostic-table

React Agnostic Table is an agnostic table component that can be used in a lot of different scenarios. The component allows the user to send all data and will deal with pagination, filtering, search, and CSV export. The component can also trigger pagination, filtering, search, and export callbacks in case server side behavior is necessary. Every part of the table receives custom classes so the table is 100% customizable.

**Npm Package:** [react-agnostic-table - npm](https://www.npmjs.com/package/react-agnostic-table)

## Installation

Install the package from npm:

```bash
npm i react-agnostic-table
```

## Testing

Run all tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

The coverage command prints percentage metrics in the terminal (Statements, Branches, Functions, and Lines) and also writes HTML and LCOV reports into the `coverage/` folder.

Run visual tests (install the Playwright browser once, then run the suite):

```bash
npx playwright install chromium
npm ci --prefix page
npm run test:visual
```

The visual command builds the library (`npm run rollup`) and the docs app, serves the docs app with `vite preview`, and checks the responsive docs page in Chromium at 360, 768 and 1280px. A full-page screenshot per viewport is saved to `visual-results/`.

## Responsive behavior

- A table wider than its container scrolls horizontally inside `.table-wrapper`. The wrapper is a focusable region (`role="region"`, labelled by `title` or `"Table"`), so keyboard users can scroll it with the arrow keys.
- Layout adapts through CSS container queries, not viewport media queries, so it follows the space the table actually gets (for example, a narrow micro-frontend panel on a wide screen):
  - `rat-table` (the table container): when the table's content width (inside its 24px padding) is 640px or less, which is an outer width of about 688px, the search, filter and export controls stack, the search input and export button take the full width, and the inset shrinks to 16px.
  - `rat-pagination` (the pagination wrapper): when the pagination wrapper is 640px wide or less (about the table's content width; 16px wider once the table is in narrow mode), 3 page buttons are shown instead of 5 and the buttons shrink to 32px. First, previous, next and last stay visible.
- The table needs a definite width from its parent: a block element or a stretched flex item. Inside an inline-block, float, absolutely positioned or shrink-to-fit flex-row parent, the container collapses because container queries ignore content width.

## Documentation Website

This repository includes a documentation site in `page/` (Vite + React).

Run it locally:

```bash
npm run rollup
npm install --prefix page
npm run dev --prefix page
```

Build it locally:

```bash
npm run build --prefix page
```

Deploy is automated by `.github/workflows/pages-deploy.yml` and publishes from `page/dist`.

## Examples

Import the default `TableComponent` and pass `headers`, `data`, and any optional configs:

```tsx
import TableComponent from "react-agnostic-table";

const headers = {
  name: "Name",
  age: "Age",
  group: "Group",
  isActive: "Active",
};

const data = [
  { name: "Ana", age: 30, group: "A", isActive: "yes" },
  { name: "Carlos", age: 25, group: "B", isActive: "no" },
];

const title = "Example table";

export function ExampleTable() {
  return (
    <TableComponent
      headers={headers}
      data={data}
      title={title}
      pagination={{ location: "center" }}
      sorting={{ sortableHeaders: ["name", "age"] }}
      search={{
        show: true,
        searchableHeaders: ["name", "age"],
        searchAllFieldsLabel: "All",
      }}
      styling={{ colorPalette: "softEarth" }}
      filter={{
        show: true,
        filterableHeaders: [
          { id: "name", type: "input" },
          { id: "age", type: "input" },
          { id: "group", type: "checkbox" },
          { id: "isActive", type: "radio" },
        ],
        location: "left",
        applyFilterLabel: "Apply",
        cancelFilterLabel: "Cancel",
      }}
      export={{
        show: true,
        exportLabel: "Export CSV",
        fileName: "users-report",
      }}
    />
  );
}
```

## Input Props:

`TableComponent` receives props directly.

### TableComponent root props

| Prop Name  | Prop Type                                               | Is Mandatory | Default Value | Description                                   |
| ---------- | ------------------------------------------------------- | ------------ | ------------- | --------------------------------------------- |
| headers    | `Record<string, string>`                                | true         |               | Maps each object key to a table header label. |
| data       | `Record<string, number \| string \| React.ReactNode>[]` | true         |               | Table rows. Keys should match `headers`.      |
| title      | `string`                                                | false        |               | Optional table title.                         |
| pagination | `TablePaginationConfig`                                 | false        | `{}`          | Pagination behavior and callbacks.            |
| sorting    | `TableSortingConfig`                                    | false        | `{}`          | Sorting behavior and callbacks.               |
| search     | `TableSearchConfig`                                     | false        | `{}`          | Search behavior and callbacks.                |
| filter     | `TableFilterConfig`                                     | false        | `{}`          | Filter behavior and callbacks.                |
| export     | `TableExportConfig`                                     | false        | `{}`          | CSV export behavior and callback override.    |
| styling    | `TableStylingConfig`                                    | false        | `{}`          | Style and theme options.                      |
| persistence | `TablePersistenceConfig`                               | false        |               | Opt-in persistence of page, sorting, search and filters in browser storage. |

### `pagination` config (`TablePaginationConfig`)

| Field       | Type                            | Default | Description                                             |
| ----------- | ------------------------------- | ------- | ------------------------------------------------------- |
| isExternal  | `boolean`                       | `false` | Indicates if pagination state is controlled externally. |
| currentPage | `number`                        | `1`     | Current page for controlled/external pagination.        |
| pageSize    | `number`                        | `10`    | Number of rows per page.                                |
| totalPages  | `number`                        |         | Optional total pages value.                             |
| location    | `"right" \| "left" \| "center"` |         | Pagination alignment.                                   |
| hideOnSinglePage | `boolean`                  | `false` | Hides the pagination controls when there is only one page (or none) and the current page is within range. |
| onChange    | `(page: number) => void`        |         | Triggered whenever page changes.                        |

### `sorting` config (`TableSortingConfig`)

| Field           | Type                                                            | Default | Description                                    |
| --------------- | --------------------------------------------------------------- | ------- | ---------------------------------------------- |
| isExternal      | `boolean`                                                       | `false` | Indicates if sorting is controlled externally. |
| sortableHeaders | `string[]`                                                      | `[]`    | Keys that are allowed to be sorted.            |
| onSort          | `(sortKey: string, direction: "asc" \| "desc" \| null) => void` |         | Callback for sorting changes.                  |

### `search` config (`TableSearchConfig`)

| Field                | Type                                              | Default | Description                                                                   |
| -------------------- | ------------------------------------------------- | ------- | ----------------------------------------------------------------------------- |
| show                 | `boolean`                                         | `false` | Shows/hides the search input.                                                 |
| isExternal           | `boolean`                                         | `false` | Indicates if search filtering is controlled externally.                       |
| searchableHeaders    | `string[]`                                        | `[]`    | Keys that can be searched.                                                    |
| searchAllFieldsLabel | `string`                                          |         | Custom label for the "All" option in search dropdown.                         |
| onSearch             | `(searchTerm: string, searchKey: string) => void` |         | Callback with current search term and selected key (`"All"` or a header key). |

### `filter` config (`TableFilterConfig`)

| Field             | Type                                    | Default     | Description                                                                  |
| ----------------- | --------------------------------------- | ----------- | ---------------------------------------------------------------------------- |
| show              | `boolean`                               | `false`     | Shows/hides the filter trigger button.                                       |
| location          | `"right" \| "left" \| "center"`         | `"center"`  | Defines where the filter modal opens (left/right sidebar or centered modal). |
| filterableHeaders | `FilterableHeader[]`                    | `[]`        | Headers and input types available in the filter modal.                       |
| onFilter          | `(filters: ActiveTableFilters) => void` |             | Callback fired whenever applied filters change.                              |
| applyFilterLabel  | `string`                                | `"Apply"`   | Custom label for the filter apply button.                                    |
| cancelFilterLabel | `string`                                | `"Cancel"`  | Custom label for the filter cancel button.                                   |
| title             | `string`                                | `"Filters"` | Custom title shown in the filter modal.                                      |

#### `FilterableHeader`

| Field        | Type                                                       | Is Mandatory | Description                                                                                   |
| ------------ | ---------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------- |
| id           | `string`                                                   | true         | Header key used to bind filter input to row values.                                           |
| type         | `"input" \| "checkbox" \| "radio" \| "date" \| "datetime"` | true         | Input type rendered for this header in the filter modal.                                      |
| filterValues | `string[]`                                                 | false        | Explicit options for `checkbox` and `radio`; if omitted, values are inferred from table data. |

### `styling` config (`TableStylingConfig`)

| Field               | Type                                       | Default     | Description                           |
| ------------------- | ------------------------------------------ | ----------- | ------------------------------------- |
| containerClassNames | `string`                                   |             | Custom class names for table wrapper. |
| titleClassNames     | `string`                                   |             | Custom class names for table title.   |
| colorPalette        | `"classic" \| "modernDark" \| "softEarth"` | `"classic"` | Built-in table color palette.         |

### `export` config (`TableExportConfig`)

| Field       | Type                             | Default          | Description                                                                                         |
| ----------- | -------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------- |
| show        | `boolean`                        | `false`          | Shows/hides the export button in the top controls area, opposite to search/filter controls.         |
| onExport    | `(data: TableRowData[]) => void` |                  | Optional override callback. When provided, it receives the processed table data and handles export. |
| exportLabel | `string`                         | `"download"`     | Custom export button text. If omitted or blank, the button label falls back to `"download"`.        |
| fileName    | `string`                         | `"table-export"` | File name used for automatic CSV downloads. `.csv` is appended if it is not provided.               |

When `onExport` is not provided, the component exports a CSV file automatically using the current processed table data (including active filters/search/sorting). The default download file name is `table-export.csv`.

### `persistence` config (`TablePersistenceConfig`)

| Field        | Type                                                                        | Default            | Description                                                                                                  |
| ------------ | --------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| storageKey   | `string`                                                                    |                    | Required. Unique key per table. The entry is stored as `rat:<storageKey>`.                                   |
| sources      | `("localStorage" \| "sessionStorage")[]`                                    | `["localStorage"]` | Storages read in order on mount; the first valid entry wins. Writes go to the first source only.             |
| features     | `{ pagination?: boolean; sorting?: boolean; search?: boolean; filters?: boolean }` | all `true`  | Pieces of state to persist. A feature set to `false` is neither read nor written.                            |
| syncOnChange | `boolean`                                                                   | `true`             | Writes the entry on every change. With `false`, the stored state is only read on mount.                      |

The state is restored on the first render (no flicker). Without `persistence`, nothing is read or written.

```tsx
<TableComponent
  headers={headers}
  data={rows}
  sorting={{ sortableHeaders: ["name"] }}
  persistence={{ storageKey: "orders-table" }}
/>
```

```tsx
<TableComponent
  headers={headers}
  data={rows}
  search={{ show: true, searchableHeaders: ["name"] }}
  persistence={{
    storageKey: "orders-table",
    sources: ["sessionStorage", "localStorage"],
    features: { search: false },
  }}
/>
```

Caveats:

- Browser storage is synchronous: the entry is written on every change, including each search keystroke.
- Entries are per origin and readable by any script on it. Search terms and filter values are stored in plain text. Never put data rows or sensitive values there; only page, sort, search and filters are stored.
- Use a unique `storageKey` per table. Tables that share a key share one entry.
- Features in external mode (`pagination.isExternal`, `sorting.isExternal`, `search.isExternal`) are never persisted.
- Search and filter state is persisted and restored only when the matching control is shown (`search.show` / `filter.show`).
- A stored page overrides `pagination.currentPage`. It is clamped to the available pages once rows exist, and it is not reset while `data` is empty (for example, during an async load).
- A stored sort, search column or filter that refers to a column that is no longer sortable, searchable or filterable is dropped.
- The state is hydrated once, on mount. Corrupt entries and storage failures (private mode, quota, blocked storage, server-side rendering) are ignored silently.

## Exports

This library exports:

- Default export: `TableComponent`
- Named export: `PaginationComponent` (accepts `hideOnSinglePage?: boolean`, default `false`, to render nothing when `totalPages <= 1` and `currentPage <= 1`)
- Named export: `SearchComponent`
- Named export: `FilterComponent`

```typescript
import TableComponent, {
  PaginationComponent,
  SearchComponent,
  FilterComponent,
} from "react-agnostic-table";
```

### Usage Architecture:

- Internal Pagination and Filtering

![Internal Filter And Pagination](assets/documentation/internal-filter-and-pagination-sequence-diagram.png)

- External Pagination and Filtering

![External Filter And Pagination](assets/documentation/external-filter-and-pagination-sequence-diagram.png)

## TO-DO's:

### Known Issues to Fix:

### Future Enhancements:

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

MIT
