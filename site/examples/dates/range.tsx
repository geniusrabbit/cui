import { DateRangePicker } from "@geniusrabbit/cui";
import { useState } from "react";

export default function ReportPeriod() {
  const [period, setPeriod] = useState({ start: "2026-12-01", end: "2026-12-24" });

  return (
    <div className="max-w-sm">
      <DateRangePicker
        label="Period"
        value={period}
        onChange={setPeriod}
        presets="default"
        allowEmptyStart={false}
        allowEmptyEnd={false}
        dimPastDates={false}
      />
    </div>
  );
}
