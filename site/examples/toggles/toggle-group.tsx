import { ToggleGroup, ToggleGroupMulti } from "@geniusrabbit/cui";
import { useState } from "react";

export default function ToggleGroups() {
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const [metrics, setMetrics] = useState<("clicks" | "spend")[]>(["clicks"]);

  return (
    <div className="flex flex-wrap items-center gap-6">
      <ToggleGroup
        value={period}
        onChange={setPeriod}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <ToggleGroupMulti
        value={metrics}
        onChange={setMetrics}
        options={[
          { value: "clicks", label: "Clicks" },
          { value: "spend", label: "Spend" },
        ]}
      />
    </div>
  );
}
