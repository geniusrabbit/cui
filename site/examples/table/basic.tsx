import { AdvancedTable, type AdvancedTableColumn } from "@geniusrabbit/cui";

type Source = { id: string; name: string; type: string; clicks: number; spend: number };

const rows: Source[] = [
  { id: "101", name: "Morning Digest", type: "Website", clicks: 48210, spend: 1204.5 },
  { id: "102", name: "City Guide", type: "Mobile app", clicks: 9120, spend: 310.2 },
  { id: "103", name: "Weather Now", type: "Newsletter", clicks: 771, spend: 42 },
];

const columns: AdvancedTableColumn<Source>[] = [
  { id: "id", header: "ID", accessor: "id", align: "right", cellClassName: "font-mono text-xs" },
  { id: "name", header: "Name", accessor: "name", truncate: true },
  { id: "type", header: "Type", accessor: "type" },
  {
    id: "clicks",
    header: "Clicks",
    align: "right",
    cellClassName: "tabular-nums",
    render: (row) => row.clicks.toLocaleString("en"),
  },
];

export default function BasicTable() {
  return <AdvancedTable rows={rows} columns={columns} />;
}
