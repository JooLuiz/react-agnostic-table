import TableComponent from "react-agnostic-table";

import {
  responsiveFilterHeaders,
  responsiveHeaders,
  responsiveRows,
  responsiveSearchableHeaders,
  responsiveSortableHeaders,
} from "../data/responsiveData";

const ResponsiveDocsPage = () => {
  return (
    <div className="page-content">
      <section className="section-header">
        <h1>Responsive behavior</h1>
        <p>
          Tables wider than their container scroll horizontally inside the table wrapper. When the
          table&apos;s content width (inside its padding) is 640px or less (a CSS container query,
          not a viewport media query), the search, filter and export controls stack and the
          pagination shows 3 page buttons instead of 5. Resize the window or open this page on a
          phone to see it.
        </p>
      </section>

      <TableComponent
        headers={responsiveHeaders}
        data={responsiveRows}
        title="Team directory"
        sorting={{ sortableHeaders: responsiveSortableHeaders }}
        search={{ show: true, searchableHeaders: responsiveSearchableHeaders }}
        filter={{ show: true, filterableHeaders: responsiveFilterHeaders }}
        export={{ show: true, fileName: "team-directory" }}
      />
    </div>
  );
};

export default ResponsiveDocsPage;
