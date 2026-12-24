import { AdvancedTable, KeyValueList } from "@geniusrabbit/cui";

type Source = { id: string; name: string; type: string; clicks: number; spend: number };

const rows: Source[] = [
  { id: "101", name: "Morning Digest", type: "Website", clicks: 48210, spend: 1204.5 },
  { id: "102", name: "City Guide", type: "Mobile app", clicks: 9120, spend: 310.2 },
  { id: "103", name: "Weather Now", type: "Newsletter", clicks: 771, spend: 42 },
];

export default function ExpandableTable() {
  return (
    <AdvancedTable
      rows={rows}
      columns={[
        { id: "name", header: "Name", accessor: "name" },
        { id: "type", header: "Type", accessor: "type" },
      ]}
      renderExpanded={(row) => (
        <KeyValueList
          entries={[
            { key: "Clicks", value: row.clicks.toLocaleString("en") },
            { key: "Spend", value: `$${row.spend.toFixed(2)}` },
          ]}
        />
      )}
    />
  );
}
