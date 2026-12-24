import { Button, EntityForm, FormSection, Input, RightDrawer } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Drawer() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open the form
      </Button>
      <RightDrawer open={open} title="New source" onClose={() => setOpen(false)}>
        <EntityForm submitLabel="New source" onSubmit={() => setOpen(false)}>
          <FormSection title="General">
            <Input label="Name" required />
          </FormSection>
        </EntityForm>
      </RightDrawer>
    </>
  );
}
