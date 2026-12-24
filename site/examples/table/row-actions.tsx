import {
  AdvancedTable,
  Button,
  PencilIcon,
  RunPauseButton,
  TableRowActions,
  Tooltip,
  TrashIcon,
} from "@geniusrabbit/cui";
import { useState } from "react";

const initial = [
  { id: "101", name: "Morning Digest", active: "ACTIVE" },
  { id: "102", name: "City Guide", active: "PAUSED" },
];

export default function RowActions() {
  const [rows, setRows] = useState(initial);
  const setActive = (id: string, active: string) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, active } : row)));

  return (
    <AdvancedTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          render: (row) => (
            <div className="flex items-center gap-2">
              <RunPauseButton
                active={row.active}
                onRun={() => setActive(row.id, "ACTIVE")}
                onPause={() => setActive(row.id, "PAUSED")}
              />
              {row.name}
            </div>
          ),
        },
        {
          id: "actions",
          header: "",
          align: "right",
          render: (row) => (
            <TableRowActions
              actions={[
                {
                  id: "delete",
                  label: "Delete",
                  icon: <TrashIcon />,
                  destructive: true,
                  onClick: () => setRows(rows.filter((item) => item.id !== row.id)),
                },
              ]}
            >
              <Tooltip content="Edit">
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label={`Edit ${row.name}`}
                  startIcon={<PencilIcon className="h-4 w-4" />}
                />
              </Tooltip>
            </TableRowActions>
          ),
        },
      ]}
    />
  );
}
