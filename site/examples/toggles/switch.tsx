import { Switch } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Switches() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="max-w-md space-y-4">
      <Switch
        label="Notify when the limit is reached"
        description="Sent by email, once a day at most"
        checked={enabled}
        onChange={(event) => setEnabled(event.target.checked)}
      />
      <Switch label="Managed by the administrator" checked disabled readOnly />
    </div>
  );
}
