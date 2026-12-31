import TableComponent from "react-agnostic-table";

import {
  responsiveFilterHeaders,
  responsiveHeaders,
  responsiveRows,
  responsiveSearchableHeaders,
  responsiveSortableHeaders,
} from "../data/responsiveData";

const PersistenceDocsPage = () => {
  return (
    <div className="page-content">
      <section className="section-header">
        <h1>Persistence</h1>
        <p>
          With the <code>persistence</code> prop, the table stores its page, sorting, search and
          filters in <code>localStorage</code> under <code>rat:docs-persistence-demo</code>. Change
          the page, sort a column, search or apply a filter, then reload: the table restores them
          on its first render.
        </p>
      </section>

      <TableComponent
        headers={responsiveHeaders}
        data={responsiveRows}
        title="Team directory (persisted)"
        sorting={{ sortableHeaders: responsiveSortableHeaders }}
        search={{ show: true, searchableHeaders: responsiveSearchableHeaders }}
        filter={{ show: true, filterableHeaders: responsiveFilterHeaders }}
        persistence={{ storageKey: "docs-persistence-demo" }}
      />
    </div>
  );
};

export default PersistenceDocsPage;
