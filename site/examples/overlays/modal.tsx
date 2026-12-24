import { Button, Input, Modal } from "@geniusrabbit/cui";
import { useState } from "react";

export default function RenameModal() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Rename
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Rename the source"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button onClick={close}>Rename</Button>
          </div>
        }
      >
        <Input label="Name" defaultValue="Morning Digest" />
      </Modal>
    </>
  );
}
