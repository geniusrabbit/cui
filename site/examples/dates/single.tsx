import { DatePicker } from "@geniusrabbit/cui";
import { useState } from "react";

export default function SingleDate() {
  const [date, setDate] = useState("2026-12-24");

  return (
    <div className="max-w-sm">
      <DatePicker label="Payment date" value={date} onChange={setDate} enableMonthYearPicker />
    </div>
  );
}
