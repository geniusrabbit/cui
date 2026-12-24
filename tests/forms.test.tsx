import { screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import {
  EntityForm,
  EntityMultiSelectField,
  FormSection,
  Input,
  RightDrawer,
} from "@geniusrabbit/cui";
import { renderCui } from "./render";

const fields = (
  <FormSection title="General">
    <Input label="Name" error="Enter a name" />
  </FormSection>
);

test("EntityForm submits once per press and never while submitting", async () => {
  const onSubmit = vi.fn();
  const { user, rerender } = renderCui(<EntityForm onSubmit={onSubmit}>{fields}</EntityForm>);
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(onSubmit).toHaveBeenCalledTimes(1);

  rerender(
    <EntityForm onSubmit={onSubmit} submitting>
      {fields}
    </EntityForm>,
  );
  await user.type(screen.getByRole("textbox"), "{enter}");
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("a read-only form has no buttons and ignores input", () => {
  renderCui(
    <EntityForm readOnly onCancel={() => {}}>
      {fields}
    </EntityForm>,
  );
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Name").closest("[inert]")).not.toBeNull();
});

test("a field is linked to its label and error", () => {
  renderCui(fields);
  const input = screen.getByLabelText("Name");
  expect(input).toHaveAccessibleDescription("Enter a name");
});

test("cancel in a drawer closes the drawer, not the page", async () => {
  const onClose = vi.fn();
  const onCancel = vi.fn();
  const { user } = renderCui(
    <RightDrawer open title="New source" onClose={onClose}>
      <EntityForm onCancel={onCancel}>{fields}</EntityForm>
    </RightDrawer>,
  );
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  expect(onCancel).not.toHaveBeenCalled();
});

test("the multi-select adds an option by search", async () => {
  const onChange = vi.fn();
  const { user } = renderCui(
    <EntityMultiSelectField
      multiple
      label="Countries"
      value={["ES"]}
      onChange={onChange}
      options={[
        { value: "ES", label: "Spain" },
        { value: "PT", label: "Portugal" },
      ]}
    />,
  );
  await user.type(screen.getByRole("combobox"), "port");
  await user.click(screen.getByRole("button", { name: /Portugal/ }));
  expect(onChange).toHaveBeenLastCalledWith(["ES", "PT"]);
});
