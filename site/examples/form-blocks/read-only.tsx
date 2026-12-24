import { EntityForm, FormGrid, FormSection, Input } from "@geniusrabbit/cui";

export default function ReadOnlyForm() {
  return (
    <EntityForm readOnly>
      <FormSection title="Company">
        <FormGrid>
          <Input label="Name" defaultValue="Traffic Desk" />
          <Input label="Tax ID" defaultValue="ES-B12345678" />
        </FormGrid>
      </FormSection>
    </EntityForm>
  );
}
