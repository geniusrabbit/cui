import { AdvancedTable } from "@geniusrabbit/cui";

const columns = [
  { id: "id", header: "ID", accessor: "id" as const },
  { id: "name", header: "Name", accessor: "name" as const },
];
const rows = [{ id: "101", name: "Morning Digest" }];

export default function TableStates() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <AdvancedTable rows={[]} columns={columns} emptyState="No sources yet" />
      <AdvancedTable rows={[]} columns={columns} loading />
      <AdvancedTable rows={rows} columns={columns} loading />
    </div>
  );
}
