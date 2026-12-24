import {
  EntityForm,
  FormGrid,
  FormSection,
  Input,
  Switch,
  useNotification,
} from "@geniusrabbit/cui";
import { useState } from "react";

export default function ContactForm() {
  const { notify } = useNotification();
  const [email, setEmail] = useState("team@example.com");
  const [digest, setDigest] = useState(true);

  return (
    <EntityForm onSubmit={() => notify({ title: `Saved ${email}` })} onCancel={() => setEmail("")}>
      <FormSection title="Contacts" description="Who gets reports and alerts">
        <FormGrid>
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input label="Phone" type="tel" />
        </FormGrid>
        <Switch
          label="Weekly digest"
          checked={digest}
          onChange={(event) => setDigest(event.target.checked)}
        />
      </FormSection>
    </EntityForm>
  );
}
