import { EntityForm, FormGrid, FormSection, Input } from "@geniusrabbit/cui";
import { useFormik } from "formik";

type Values = { name: string; price: string };

function validate(values: Values) {
  const errors: Partial<Values> = {};
  if (!values.name.trim()) errors.name = "Enter a name";
  if (!(Number(values.price) > 0)) errors.price = "The price must be above zero";
  return errors;
}

export default function PriceForm() {
  const formik = useFormik<Values>({
    initialValues: { name: "", price: "0" },
    validate,
    onSubmit: async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (values.name === "taken") formik.setStatus("This name is already used.");
    },
  });
  const errorOf = (name: keyof Values) => (formik.touched[name] ? formik.errors[name] : undefined);

  return (
    <EntityForm
      onSubmit={formik.handleSubmit}
      submitting={formik.isSubmitting}
      submitLabel="New price"
      error={formik.status}
    >
      <FormSection title="Price">
        <FormGrid>
          <Input
            {...formik.getFieldProps("name")}
            label="Name"
            required
            hint="Enter “taken” to see a request error"
            error={errorOf("name")}
          />
          <Input
            {...formik.getFieldProps("price")}
            label="Price"
            required
            prefix="$"
            error={errorOf("price")}
          />
        </FormGrid>
      </FormSection>
    </EntityForm>
  );
}
