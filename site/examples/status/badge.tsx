import { Badge } from "@geniusrabbit/cui";

export default function Badges() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="success">Approved</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="error">Rejected</Badge>
      <Badge variant="info">Beta</Badge>
      <Badge>Draft</Badge>
      <Badge pill={false}>HTTP 204</Badge>
    </div>
  );
}
