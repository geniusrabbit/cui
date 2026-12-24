import { CopyIcon, PageActionsMenu, PencilIcon, TrashIcon } from "@geniusrabbit/cui";

export default function PageActions() {
  return (
    <div className="flex items-center gap-2 text-sm font-medium">
      Morning Digest
      <PageActionsMenu
        actions={[
          { id: "edit", label: "Edit", icon: <PencilIcon />, shortcut: "E" },
          { id: "copy", label: "Copy ID", icon: <CopyIcon /> },
          {
            id: "delete",
            label: "Delete",
            icon: <TrashIcon />,
            destructive: true,
            separated: true,
          },
        ]}
      />
    </div>
  );
}
