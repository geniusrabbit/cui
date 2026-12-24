import { Button, PlusIcon } from "@geniusrabbit/cui";

export default function ButtonSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button startIcon={<PlusIcon className="h-4 w-4" />}>New source</Button>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}
