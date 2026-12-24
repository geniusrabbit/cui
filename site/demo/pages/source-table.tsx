import {
  AdvancedTable,
  Badge,
  Button,
  ErrorCircleIcon,
  EyeIcon,
  Link,
  PencilIcon,
  RunPauseButton,
  TableRowActions,
  Tooltip,
  TrashIcon,
  useDefaultBulkActions,
  type AdvancedTableColumn,
  type AdvancedTableSortState,
} from "@geniusrabbit/cui";
import type { ReactNode } from "react";
import { sourceTypes, type Source, type SourceActive } from "../data";

const statusBadge = {
  APPROVED: { variant: "success", label: "Approved" },
  PENDING: { variant: "warning", label: "Pending" },
  REJECTED: { variant: "error", label: "Rejected" },
} as const;

type SourceTableProps = {
  rows: Source[];
  loading: boolean;
  onRefresh: () => Promise<unknown>;
  sort: AdvancedTableSortState;
  onSortChange: (sort: AdvancedTableSortState) => void;
  onSetActive: (ids: string[], active: SourceActive) => Promise<void>;
  onDelete: (ids: string[]) => Promise<void>;
  filters: ReactNode;
};

export function SourceTable({
  rows,
  loading,
  onRefresh,
  sort,
  onSortChange,
  onSetActive,
  onDelete,
  filters,
}: SourceTableProps) {
  const bulkActions = useDefaultBulkActions<Source>({
    onRun: (ids) => onSetActive(ids, "ACTIVE"),
    onPause: (ids) => onSetActive(ids, "PAUSED"),
    onDelete,
  });

  const columns: AdvancedTableColumn<Source>[] = [
    {
      id: "id",
      header: "ID",
      align: "right",
      sortable: true,
      cellClassName: "font-mono text-xs text-slate-500 dark:text-slate-400",
      accessor: "id",
    },
    {
      id: "title",
      header: "Name",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.status === "REJECTED" ? (
            <Tooltip content="Rejected">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-destructive">
                <ErrorCircleIcon className="h-4 w-4" />
              </span>
            </Tooltip>
          ) : (
            <RunPauseButton
              active={row.active}
              pending={row.status === "PENDING"}
              onRun={() => onSetActive([row.id], "ACTIVE")}
              onPause={() => onSetActive([row.id], "PAUSED")}
            />
          )}
          <div className="min-w-0">
            <Link
              href={`/demo/sources/${row.id}/edit`}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              {row.title}
            </Link>
            <span className="mt-0.5 block max-w-[260px] truncate text-xs text-slate-500 dark:text-slate-400">
              {row.url}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "status",
      header: "Approval",
      sortable: true,
      render: (row) => (
        <Badge variant={statusBadge[row.status].variant}>{statusBadge[row.status].label}</Badge>
      ),
    },
    {
      id: "type",
      header: "Type",
      render: (row) => sourceTypes.find((type) => type.value === row.type)?.label,
    },
    {
      id: "clicks",
      header: "Clicks",
      align: "right",
      sortable: true,
      cellClassName: "tabular-nums",
      render: (row) => row.clicks.toLocaleString("en"),
    },
    { id: "updatedAt", header: "Updated", accessor: "updatedAt", sortable: true },
    {
      id: "actions",
      header: "",
      align: "right",
      render: (row) => (
        <TableRowActions
          actions={[
            { id: "open", label: "Open", icon: <EyeIcon />, href: `/demo/sources/${row.id}` },
            {
              id: "delete",
              label: "Delete",
              icon: <TrashIcon />,
              destructive: true,
              onClick: () => onDelete([row.id]),
            },
          ]}
        >
          <Tooltip content="Edit">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              href={`/demo/sources/${row.id}/edit`}
              aria-label={`Edit ${row.title}`}
              startIcon={<PencilIcon className="h-4 w-4" />}
            />
          </Tooltip>
        </TableRowActions>
      ),
    },
  ];

  return (
    <AdvancedTable
      stickyHeader
      rows={rows}
      columns={columns}
      rowKey={(row) => row.id}
      loading={loading}
      emptyState="No sources match the filters"
      onRefresh={onRefresh}
      toolbarActions={filters}
      sorting={{ sort, onSortChange }}
      selection={{ bulkActions, selectVariant: "ghost" }}
    />
  );
}
