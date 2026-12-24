import { Button, Card } from "@geniusrabbit/cui";

export default function InfoCard() {
  return (
    <Card
      className="max-w-md"
      header={<h3 className="text-sm font-semibold">Verification</h3>}
      footer={
        <Button size="sm" variant="secondary">
          Check now
        </Button>
      }
    >
      <p className="text-sm">Add the code to the page and run the check.</p>
    </Card>
  );
}
