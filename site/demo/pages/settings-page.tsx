import {
  EntityForm,
  FormLayout,
  FormSection,
  Input,
  SettingsIcon,
  Switch,
  useNotification,
} from "@geniusrabbit/cui";
import { useState } from "react";

const saved = { company: "Traffic Desk", email: "team@example.com", digest: true };

export function SettingsPage() {
  const [values, setValues] = useState(saved);
  const { notify } = useNotification();
  const changed = JSON.stringify(values) !== JSON.stringify(saved);

  return (
    <FormLayout title="Settings" icon={<SettingsIcon />}>
      <EntityForm
        submitDisabled={!changed}
        onSubmit={() => notify({ title: "Settings saved" })}
      >
        <FormSection title="Company">
          <Input
            label="Name"
            value={values.company}
            onChange={(event) => setValues({ ...values, company: event.target.value })}
          />
          <Input
            label="Contact email"
            type="email"
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
          />
        </FormSection>
        <FormSection title="Notifications">
          <Switch
            label="Weekly digest"
            description="Sent on Monday morning"
            checked={values.digest}
            onChange={(event) => setValues({ ...values, digest: event.target.checked })}
          />
        </FormSection>
      </EntityForm>
    </FormLayout>
  );
}
