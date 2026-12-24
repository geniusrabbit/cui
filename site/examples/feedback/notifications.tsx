import { Button, useNotification } from "@geniusrabbit/cui";

export default function Notifications() {
  const { notify } = useNotification();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => notify({ title: "Changes saved" })}>
        Result
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          notify({
            variant: "error",
            title: "Could not delete the source",
            body: "It is used by two campaigns.",
            duration: 0,
          })
        }
      >
        Error that stays
      </Button>
    </div>
  );
}
