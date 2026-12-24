import { StatusSignal } from "@geniusrabbit/cui";

export default function Signals() {
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      {["APPROVED", "PENDING", "REJECTED"].map((status) => (
        <span key={status} className="flex items-center gap-2">
          <StatusSignal status={status} />
          {status.toLowerCase()}
        </span>
      ))}
    </div>
  );
}
