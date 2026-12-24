import { Button, SectionHeader } from "@geniusrabbit/cui";

export default function Header() {
  return (
    <SectionHeader
      title="Team"
      description="People with access to this account"
      action={
        <Button size="sm" variant="secondary">
          Invite
        </Button>
      }
    />
  );
}
