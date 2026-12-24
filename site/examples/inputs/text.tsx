import { Input, Textarea } from "@geniusrabbit/cui";
import { useState } from "react";

export default function TextFields() {
  const [name, setName] = useState("");

  return (
    <div className="grid max-w-2xl gap-6">
      <Input
        label="Name"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={name.trim() ? undefined : "Enter a name"}
      />
      <Input label="URL" type="url" placeholder="https://" hint="The address users open" />
      <Textarea label="Notes" rows={3} />
    </div>
  );
}
