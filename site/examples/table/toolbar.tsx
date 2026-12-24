import { AdvancedTable, SearchBar, Select, type AdvancedTableColumn } from "@geniusrabbit/cui";
import { useState } from "react";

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

export default function FilteredTable() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const found = rows.filter(
    (row) =>
      row.name.toLowerCase().includes(search.toLowerCase()) && (!type || row.type === type),
  );

  return (
    <AdvancedTable
      rows={found}
      columns={columns}
      emptyState="No sources match the filters"
      onRefresh={() => new Promise((resolve) => setTimeout(resolve, 800))}
      toolbarActions={
        <>
          <SearchBar value={search} onSearch={setSearch} placeholder="Name" />
          <Select
            aria-label="Type"
            placeholder="All types"
            placeholderDisabled={false}
            options={[
              { value: "Website", label: "Website" },
              { value: "Mobile app", label: "Mobile app" },
            ]}
            value={type}
            onChange={(event) => setType(event.target.value)}
          />
        </>
      }
    />
  );
}
