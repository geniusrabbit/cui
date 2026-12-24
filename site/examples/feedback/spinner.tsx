import { Button, Spinner, Tooltip } from "@geniusrabbit/cui";

export default function Waiting() {
  return (
    <div className="flex items-center gap-6">
      <Spinner />
      <Tooltip content="Updated every 5 minutes">
        <Button variant="ghost" size="sm">
          Hover me
        </Button>
      </Tooltip>
    </div>
  );
}
