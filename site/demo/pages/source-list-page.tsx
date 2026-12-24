import {
  Button,
  ListLayout,
  Pagination,
  PlusIcon,
  RtbSourceIcon,
  SearchBar,
  Select,
  useConfirm,
  useNotification,
  type AdvancedTableSortState,
} from "@geniusrabbit/cui";
import { useState } from "react";
import { sourcesApi, useSources, type SourceActive } from "../data";
import { SourceTable } from "./source-table";

export function SourceListPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<AdvancedTableSortState>({ columnId: "id", direction: "desc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { rows, total, loading, refetch } = useSources({ search, status, sort, page, pageSize });
  const { confirm } = useConfirm();
  const { notify } = useNotification();

  const setActive = (ids: string[], active: SourceActive) => sourcesApi.patch(ids, { active });

  async function remove(ids: string[]) {
    const confirmed = await confirm({
      title: ids.length === 1 ? "Delete the source?" : `Delete ${ids.length} sources?`,
      description: "Its statistics stay in the reports.",
      confirmLabel: "Delete",
    });
    if (!confirmed) return;
    await sourcesApi.remove(ids);
    notify({ title: ids.length === 1 ? "Source deleted" : `${ids.length} sources deleted` });
  }

  return (
    <ListLayout
      title="Sources"
      icon={<RtbSourceIcon />}
      action={
        <Button href="/demo/sources/new" startIcon={<PlusIcon className="h-4 w-4" />}>
          New source
        </Button>
      }
      pagination={
        <Pagination
          page={page}
          total={total}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setPage}
          onPageSizeChange={(next) => {
            setPageSize(next);
            setPage(1);
          }}
        />
      }
    >
      <SourceTable
        rows={rows}
        loading={loading}
        onRefresh={refetch}
        sort={sort}
        onSortChange={setSort}
        onSetActive={setActive}
        onDelete={remove}
        filters={
          <>
            <SearchBar
              value={search}
              placeholder="Name, URL or ID"
              onSearch={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />
            <Select
              aria-label="Status"
              value={status}
              placeholder="All statuses"
              placeholderDisabled={false}
              options={[
                { value: "APPROVED", label: "Approved" },
                { value: "PENDING", label: "Pending" },
                { value: "REJECTED", label: "Rejected" },
              ]}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            />
          </>
        }
      />
    </ListLayout>
  );
}
