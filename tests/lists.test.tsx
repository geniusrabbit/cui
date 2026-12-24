import { screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import {
  AdvancedTable,
  ListLayout,
  Pagination,
  useDefaultBulkActions,
  type AdvancedTableColumn,
} from "@geniusrabbit/cui";
import { renderCui } from "./render";

type Row = { id: string; name: string };
const rows: Row[] = [
  { id: "1", name: "Digest" },
  { id: "2", name: "Guide" },
];
const columns: AdvancedTableColumn<Row>[] = [
  { id: "name", header: "Name", accessor: "name", sortable: true },
];

test("rows stay visible while the table reloads", () => {
  renderCui(<AdvancedTable rows={rows} columns={columns} loading />);
  expect(screen.getByText("Digest")).toBeInTheDocument();
});

test("a sortable header reports the column and the direction", async () => {
  const onSortChange = vi.fn();
  const { user } = renderCui(
    <AdvancedTable
      rows={rows}
      columns={columns}
      sorting={{ sort: { columnId: "name", direction: "asc" }, onSortChange }}
    />,
  );
  await user.click(within(screen.getByRole("columnheader")).getByRole("button"));
  expect(onSortChange).toHaveBeenCalledWith({ columnId: "name", direction: "desc" });
});

test("a bulk action gets the ids of the checked rows", async () => {
  const onDelete = vi.fn();
  function Table() {
    const bulkActions = useDefaultBulkActions<Row>({ onDelete });
    return <AdvancedTable rows={rows} columns={columns} selection={{ bulkActions }} />;
  }
  const { user } = renderCui(<Table />, { locale: "ru" });
  await user.click(screen.getAllByRole("checkbox")[2]);
  await user.click(screen.getByRole("button", { name: "Удалить" }));
  expect(onDelete).toHaveBeenCalledWith(["2"]);
});

test("ListLayout keeps the table under a load error", () => {
  renderCui(
    <ListLayout bare title="Sources" error="Could not load sources.">
      <AdvancedTable rows={rows} columns={columns} />
    </ListLayout>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Could not load sources.");
  expect(screen.getByRole("table")).toBeInTheDocument();
});

test("pagination moves to the next page", async () => {
  const onPageChange = vi.fn();
  const { user } = renderCui(
    <Pagination page={2} total={60} pageSize={20} onPageChange={onPageChange} />,
  );
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(onPageChange).toHaveBeenCalledWith(3);
});
