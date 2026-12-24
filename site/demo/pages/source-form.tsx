import {
  DateRangePicker,
  EntityForm,
  EntityMultiSelectField,
  FormGrid,
  FormSection,
  Input,
  Select,
  Switch,
  Textarea,
} from "@geniusrabbit/cui";
import { useFormik } from "formik";
import { categoryOptions, sourceTypes, type SourceInput } from "../data";

type SourceFormProps = {
  initialValues: SourceInput;
  submitLabel?: string;
  submitting: boolean;
  error?: string;
  onSubmit: (values: SourceInput) => void;
  onCancel: () => void;
};

function validate(values: SourceInput) {
  const errors: Partial<Record<keyof SourceInput, string>> = {};
  if (!values.title.trim()) errors.title = "Enter a name";
  if (!/^https?:\/\/\S+$/.test(values.url)) errors.url = "Enter a full address, https://…";
  if (!(Number(values.price) > 0)) errors.price = "The price must be above zero";
  return errors;
}

/** Fields only. It knows nothing about the API or where it is shown. */
export function SourceForm({ initialValues, onSubmit, ...form }: SourceFormProps) {
  const formik = useFormik({ initialValues, validate, onSubmit });
  const { values, setFieldValue } = formik;
  const errorOf = (name: keyof SourceInput) =>
    formik.touched[name] ? (formik.errors[name] as string | undefined) : undefined;

  return (
    <EntityForm {...form} onSubmit={formik.handleSubmit}>
      <FormSection title="General">
        <Input
          {...formik.getFieldProps("title")}
          label="Name"
          required
          error={errorOf("title")}
        />
        <FormGrid>
          <Input
            {...formik.getFieldProps("url")}
            label="URL"
            required
            placeholder="https://"
            error={errorOf("url")}
          />
          <Select {...formik.getFieldProps("type")} label="Type" options={sourceTypes} />
        </FormGrid>
        <EntityMultiSelectField
          multiple
          label="Categories"
          options={categoryOptions}
          value={values.categories}
          onChange={(next) => setFieldValue("categories", next)}
        />
      </FormSection>

      <FormSection title="Price and limits">
        <FormGrid>
          <Input
            {...formik.getFieldProps("price")}
            label="Price per click"
            required
            inputMode="decimal"
            prefix="$"
            error={errorOf("price")}
          />
          <Input
            {...formik.getFieldProps("dailyLimit")}
            label="Clicks per day"
            inputMode="numeric"
            hint="Leave empty for no limit"
          />
        </FormGrid>
        <Switch
          label="Notify when the limit is reached"
          checked={values.notifyOnLimit}
          onChange={(event) => setFieldValue("notifyOnLimit", event.target.checked)}
        />
      </FormSection>

      <FormSection title="Schedule and notes" collapsible defaultCollapsed>
        <DateRangePicker
          label="Active dates"
          description="Leave the end empty to run without a limit"
          value={{ start: values.startDate, end: values.endDate }}
          onChange={({ start, end }) => {
            void setFieldValue("startDate", start);
            void setFieldValue("endDate", end);
          }}
        />
        <Textarea {...formik.getFieldProps("notes")} label="Notes" rows={3} />
      </FormSection>
    </EntityForm>
  );
}
