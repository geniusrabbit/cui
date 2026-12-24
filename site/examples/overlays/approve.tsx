import { ApproveRejectMenu, CheckIcon, CloseIcon } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Approval() {
  const [result, setResult] = useState("");

  return (
    <div className="flex items-center gap-2 text-sm">
      <ApproveRejectMenu
        variant="approve"
        startIcon={<CheckIcon className="h-4 w-4" />}
        labels={{
          triggerAria: "Approve",
          commentLabel: "Comment",
          commentPlaceholder: "Optional",
          submit: "Approve",
        }}
        onSubmit={(comment) => setResult(`Approved. ${comment}`)}
      />
      <ApproveRejectMenu
        variant="reject"
        startIcon={<CloseIcon className="h-4 w-4" />}
        labels={{
          triggerAria: "Reject",
          commentLabel: "Reason",
          commentPlaceholder: "The owner will see it",
          submit: "Reject",
        }}
        onSubmit={(comment) => setResult(`Rejected. ${comment}`)}
      />
      {result}
    </div>
  );
}
