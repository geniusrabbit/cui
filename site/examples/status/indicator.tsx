import { EntityStatusIndicator, RtbSourceIcon } from "@geniusrabbit/cui";

const states = [
  { label: "Running", status: "APPROVED", active: "ACTIVE" },
  { label: "Paused", status: "APPROVED", active: "PAUSED" },
  { label: "Pending", status: "PENDING", active: "PAUSED" },
  { label: "Rejected", status: "REJECTED", active: "PAUSED", message: "The site does not open" },
  { label: "Private", status: "APPROVED", active: "ACTIVE", private: "PRIVATE" },
];

export default function Indicators() {
  return (
    <div className="flex flex-wrap gap-8 text-sm">
      {states.map(({ label, ...state }) => (
        <div key={label} className="flex items-center gap-3">
          <EntityStatusIndicator {...state}>
            <RtbSourceIcon className="h-6 w-6" />
          </EntityStatusIndicator>
          {label}
        </div>
      ))}
    </div>
  );
}
