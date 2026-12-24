import { Callout } from "@geniusrabbit/cui";

export default function Callouts() {
  return (
    <div className="max-w-2xl space-y-3">
      <Callout>Could not load sources. Refresh the table to try again.</Callout>
      <Callout variant="warning">The balance covers about two more days.</Callout>
      <Callout variant="success">The domain is confirmed.</Callout>
    </div>
  );
}
