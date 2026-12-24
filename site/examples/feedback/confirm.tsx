import { Button, useConfirm } from "@geniusrabbit/cui";
import { useState } from "react";

export default function ConfirmDelete() {
  const { confirm } = useConfirm();
  const [answer, setAnswer] = useState("");

  async function remove() {
    const confirmed = await confirm({
      title: "Delete the source?",
      description: "Its statistics stay in the reports.",
      confirmLabel: "Delete",
    });
    setAnswer(confirmed ? "Deleted" : "Kept");
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <Button variant="danger" onClick={remove}>
        Delete
      </Button>
      {answer}
    </div>
  );
}
