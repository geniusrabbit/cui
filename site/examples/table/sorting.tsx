import {
  AdvancedTable,
  type AdvancedTableColumn,
  type AdvancedTableSortState,
} from "@geniusrabbit/cui";
import { useState } from "react";

type Source = { id: string; name: string; type: string; clicks: number; spend: number };

const rows: Source[] = [
  { id: "101", name: "Morning Digest", type: "Website", clicks: 48210, spend: 1204.5 },
  { id: "102", name: "City Guide", type: "Mobile app", clicks: 9120, spend: 310.2 },
  { id: "103", name: "Weather Now", type: "Newsletter", clicks: 771, spend: 42 },
];

const columns: AdvancedTableColumn<Source>[] = [
  { id: "name", header: "Name", accessor: "name", sortable: true },
  { id: "clicks", header: "Clicks", accessor: "clicks", align: "right", sortable: true },
];

export default function SortableTable() {
  const [sort, setSort] = useState<AdvancedTableSortState>({
    columnId: "clicks",
    direction: "desc",
  });

  // In a project the API sorts: pass `sort` to the query and render its rows.
  const key = sort.columnId as "name" | "clicks";
  const sorted = [...rows].sort(
    (a, b) => (a[key] > b[key] ? 1 : -1) * (sort.direction === "asc" ? 1 : -1),
  );

  return (
    <AdvancedTable rows={sorted} columns={columns} sorting={{ sort, onSortChange: setSort }} />
  );
}
