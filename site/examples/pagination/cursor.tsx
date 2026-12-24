import { CursorPagination } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Cursor() {
  const [page, setPage] = useState(1);

  return (
    <CursorPagination
      page={page}
      hasNextPage={page < 5}
      onPrevious={() => setPage(page - 1)}
      onNext={() => setPage(page + 1)}
    />
  );
}
