import { ProcessingStatus } from "@geniusrabbit/cui";

export default function Processing() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ProcessingStatus status="PROGRESS" />
      <ProcessingStatus status="ERROR" />
      <ProcessingStatus status="DELETED" />
    </div>
  );
}
