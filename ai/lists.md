# Lists

A list is `ListLayout` with one `AdvancedTable`. Two files per entity:

| File | Holds |
| --- | --- |
| `source-list-page.tsx` | query, filter state, page, mutations, confirm |
| `source-table.tsx` | columns, row actions, bulk actions. Props in, callbacks out |

Working reference: [List](#/layouts/list).

## Page

```tsx
<ListLayout
  title="Sources"
  icon={<RtbSourceIcon />}
  error={error ? "Could not load sources." : undefined}
  action={
    <Button href="/sources/new" startIcon={<PlusIcon className="h-4 w-4" />}>
      New source
    </Button>
  }
  pagination={<Pagination page={page} total={total} pageSize={20} onPageChange={setPage} />}
>
  <SourceTable
    rows={rows}
    loading={loading}
    onRefresh={() => refetch()}
    sort={sort}
    onSortChange={setSort}
    onDelete={remove}
    filters={<SearchBar value={search} onSearch={changeSearch} placeholder="Name or ID" />}
  />
</ListLayout>
```

- Changing a filter or the page size returns to page 1.
- Search, filters, sorting and pages belong to the API. `rows` is the current page only.
- Unknown total: `CursorPagination`.
- An error is shown above the table. The rows already loaded stay.

## Table

```tsx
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
```

- `onRefresh` returns the promise of the query. `() => void refetch()` drops it, and the spinner stops early.
- `loading` keeps the rows and shows a line under the header. Never replace the table with a spinner.
- `stickyHeader` is for the main table of a page, not for tables in drawers and modals.
- `bulkActions` come from `useDefaultBulkActions` (delete, run, pause). Add your own to the array.

## Columns, in this order

1. **ID**: `align: "right"`, `font-mono text-xs`.
2. **Name**: `RunPauseButton` on the left if the item can run, then the name as a link to the edit form, then
   a second line in small muted text if needed. There is no separate "state" column.
3. **Approval** or another status: `Badge`.
4. Properties. Long text gets `truncate`.
5. Numbers: `align: "right"` and `tabular-nums`. Same precision in the whole column.
6. **Actions**: `header: ""`, `align: "right"`, `TableRowActions`.

Give `sortable` only to columns the API can sort.

## Row actions

```tsx
<TableRowActions actions={[{ id: "delete", label: "Delete", icon: <TrashIcon />, destructive: true, onClick }]}>
  <Tooltip content="Edit">
    <Button variant="ghost" size="sm" iconOnly href={editUrl} aria-label="Edit"
      startIcon={<PencilIcon className="h-4 w-4" />} />
  </Tooltip>
</TableRowActions>
```

The pencil is visible, everything else is in the `…` menu after it. Delete is last. A row has no text buttons.
Do not add `onRowClick` when the name is already a link.

## Filters

All in `toolbarActions`, in one row: search first, then `Select` with an "All …" placeholder and
`placeholderDisabled={false}`, then `EntityMultiSelectField compact`, then dates. Toolbar controls have no
labels, so give each an `aria-label` or a clear placeholder. More than five filters do not fit: keep the
frequent ones and move the rest to a `RightDrawer` with `width="narrow"`.

## Checklist

- [ ] `ListLayout`, one `AdvancedTable`, no `<table>`
- [ ] Name links to the edit form; actions are pencil and `…`
- [ ] Filters in the toolbar; changing them returns to page 1
- [ ] `onRefresh` returns a promise
- [ ] Delete asks through `useConfirm`, for one row and for several
- [ ] Empty state says what is empty
- [ ] Error above the table, rows kept
