import { Button, EmptyState, RtbSourceIcon } from "@geniusrabbit/cui";

export default function NoSources() {
  return (
    <EmptyState
      icon={<RtbSourceIcon className="h-6 w-6" />}
      title="No sources yet"
      description="Add the first one to start receiving traffic."
      action={<Button size="sm">New source</Button>}
    />
  );
}
