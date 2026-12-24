import { Input, SearchIcon } from "@geniusrabbit/cui";

export default function InputAffixes() {
  return (
    <div className="grid max-w-2xl gap-6 md:grid-cols-2">
      <Input label="Price" prefix="$" inputMode="decimal" defaultValue="0.50" />
      <Input label="Fee" suffix="%" inputMode="decimal" defaultValue="12" />
      <Input label="Search" prefix={<SearchIcon className="h-4 w-4" />} placeholder="Name or ID" />
    </div>
  );
}
