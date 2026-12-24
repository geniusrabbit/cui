import { AdvancedTable } from "@geniusrabbit/cui";

type Row = { id: string; name: string; clicks: number; spend: number; children?: Row[] };

const rows: Row[] = [
  {
    id: "es",
    name: "Spain",
    clicks: 31200,
    spend: 940,
    children: [
      { id: "phone", name: "Phone", clicks: 24100, spend: 700 },
      { id: "desktop", name: "Desktop", clicks: 7100, spend: 240 },
    ],
  },
  { id: "pt", name: "Portugal", clicks: 8400, spend: 215 },
];

const total: Row = { id: "total", name: "Total", clicks: 39600, spend: 1155 };

export default function TreeTable() {
  return (
    <AdvancedTable
      rows={rows}
      columns={[
        { id: "name", header: "Country", accessor: "name" },
        {
          id: "clicks",
          header: "Clicks",
          align: "right",
          render: (row) => row.clicks.toLocaleString("en"),
        },
        { id: "spend", header: "Spend", align: "right", render: (row) => `$${row.spend}` },
      ]}
      columnGroups={[{ id: "metrics", header: "Metrics", columnIds: ["clicks", "spend"] }]}
      getSubRows={(row) => row.children}
      defaultExpandedIds={["es"]}
      summaryRow={total}
    />
  );
}
