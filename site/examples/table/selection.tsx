import {
  AdvancedTable,
  useDefaultBulkActions,
  useNotification,
  type AdvancedTableColumn,
} from "@geniusrabbit/cui";

type Source = { id: string; name: string; type: string; clicks: number; spend: number };

const rows: Source[] = [
  { id: "101", name: "Morning Digest", type: "Website", clicks: 48210, spend: 1204.5 },
  { id: "102", name: "City Guide", type: "Mobile app", clicks: 9120, spend: 310.2 },
  { id: "103", name: "Weather Now", type: "Newsletter", clicks: 771, spend: 42 },
];

const columns: AdvancedTableColumn<Source>[] = [
  { id: "name", header: "Name", accessor: "name" },
  { id: "type", header: "Type", accessor: "type" },
];

export default function SelectableTable() {
  const { notify } = useNotification();
  const bulkActions = useDefaultBulkActions<Source>({
    onRun: (ids) => void notify({ title: `Started ${ids.join(", ")}` }),
    onPause: (ids) => void notify({ title: `Paused ${ids.join(", ")}` }),
    onDelete: (ids) => void notify({ title: `Deleted ${ids.join(", ")}` }),
  });

  return (
    <AdvancedTable
      rows={rows}
      columns={columns}
      selection={{
        bulkActions,
        groups: [{ id: "web", label: "All websites", match: (row) => row.type === "Website" }],
      }}
    />
  );
}
