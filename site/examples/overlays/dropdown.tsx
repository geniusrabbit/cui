import {
  Button,
  Dropdown,
  DropdownItem,
  PrintIcon,
  TableIcon,
  TrashIcon,
} from "@geniusrabbit/cui";

export default function Menu() {
  return (
    <Dropdown align="left" trigger={<Button variant="secondary">Export</Button>}>
      <DropdownItem icon={<TableIcon />}>CSV</DropdownItem>
      <DropdownItem icon={<PrintIcon />}>PDF</DropdownItem>
      <DropdownItem icon={<TrashIcon />} destructive>
        Delete report
      </DropdownItem>
    </Dropdown>
  );
}
