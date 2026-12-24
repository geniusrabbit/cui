import { Pagination } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Pages() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(20);

  return (
    <Pagination
      page={page}
      total={437}
      pageSize={pageSize}
      pageSizeOptions={[20, 50, 100]}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPage(1);
      }}
    />
  );
}
