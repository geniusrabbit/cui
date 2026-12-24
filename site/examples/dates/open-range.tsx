import { DateRangePicker } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Schedule() {
  const [schedule, setSchedule] = useState({ start: "2026-12-24", end: "" });

  return (
    <div className="max-w-sm">
      <DateRangePicker
        label="Active dates"
        description="Leave the end empty to run without a limit"
        value={schedule}
        onChange={setSchedule}
        allowEmptyStart={false}
      />
    </div>
  );
}
