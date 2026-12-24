import { Button } from "@geniusrabbit/cui";

export default function ButtonVariants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="ghost">Details</Button>
      <Button variant="success">Approve</Button>
      <Button variant="warn">Pause</Button>
      <Button variant="danger">Delete</Button>
    </div>
  );
}
