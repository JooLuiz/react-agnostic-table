import { useMemo, useState } from "react";
import { PaginationComponent } from "react-agnostic-table";

import PlaygroundPanel from "../components/PlaygroundPanel";
import PropsTable from "../components/PropsTable";
import { paginationProps } from "../data/docsData";

const PaginationDocsPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(12);
  const [hideOnSinglePage, setHideOnSinglePage] = useState(false);
  const [paginationLocation, setPaginationLocation] = useState<"left" | "center" | "right">("center");

  const paginationCode = useMemo(() => {
    return `<PaginationComponent
  currentPage={${currentPage}}
  totalPages={${totalPages}}
  paginationLocation="${paginationLocation}"${hideOnSinglePage ? "\n  hideOnSinglePage" : ""}
  onPageChange={(page) => setCurrentPage(page)}
/>`;
  }, [currentPage, hideOnSinglePage, paginationLocation, totalPages]);

  return (
    <div className="page-content">
      <section className="section-header">
        <h1>PaginationComponent</h1>
        <p>Standalone pagination controls with page navigation and alignment options.</p>
      </section>

      <PlaygroundPanel
        title="Pagination playground"
        description="Switch between code and rendered controls while changing alignment, total pages, active page and single-page hiding."
        code={paginationCode}
        controls={
          <div className="control-grid">
            <label>
              Current page
              <input
                type="number"
                min={1}
                max={totalPages}
                value={currentPage}
                onChange={(event) =>
                  setCurrentPage(Math.max(1, Math.min(totalPages, Number(event.target.value) || 1)))
                }
              />
            </label>
            <label>
              Total pages
              <select
                value={totalPages}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setTotalPages(value);
                  setCurrentPage((page) => Math.min(page, value));
                }}
              >
                <option value={1}>1</option>
                <option value={12}>12</option>
              </select>
            </label>
            <label>
              Alignment
              <select
                value={paginationLocation}
                onChange={(event) => setPaginationLocation(event.target.value as "left" | "center" | "right")}
              >
                <option value="left">left</option>
                <option value="center">center</option>
                <option value="right">right</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={hideOnSinglePage}
                onChange={() => setHideOnSinglePage((value) => !value)}
              />
              Hide on single page
            </label>
          </div>
        }
      >
        <PaginationComponent
          currentPage={currentPage}
          totalPages={totalPages}
          paginationLocation={paginationLocation}
          hideOnSinglePage={hideOnSinglePage}
          onPageChange={setCurrentPage}
        />
      </PlaygroundPanel>

      <PropsTable title="Props (`PaginationComponentProps`)" rows={paginationProps} />
    </div>
  );
};

export default PaginationDocsPage;
