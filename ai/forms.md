# Forms

Every create and edit form opens in two ways with the same code:

- a link inside the app opens it in a `RightDrawer` over the current page;
- a direct link or a reload opens it as a full page in `FormLayout`.

Working references: [Edit form](#/layouts/form), [Form in a drawer](#/layouts/form-drawer).

## Three layers

| Layer | File | Holds |
| --- | --- | --- |
| Shell | page and drawer | `FormLayout` or `RightDrawer`, where to go after |
| Content | `source-edit-content.tsx` | loading, saving, request error, notification |
| Form | `source-form.tsx` | fields and validation. Props: `initialValues`, `onSubmit`, `onCancel` |

Create and edit share the form. Never copy fields between the page and the drawer.

## Form

```tsx
<EntityForm
  onSubmit={formik.handleSubmit}
  onCancel={onCancel}
  submitting={submitting}
  submitLabel="New source"
  error={requestError}
>
  <FormSection title="General">
    <Input {...formik.getFieldProps("title")} label="Name" required error={errorOf("title")} />
    <FormGrid>
      <Input {...formik.getFieldProps("url")} label="URL" required error={errorOf("url")} />
      <Select {...formik.getFieldProps("type")} label="Type" options={types} />
    </FormGrid>
  </FormSection>
  <FormSection title="Schedule" collapsible defaultCollapsed>…</FormSection>
</EntityForm>
```

- `EntityForm` draws the error, the buttons and the line above them. Never add your own.
- On edit leave `submitLabel` out. On create name the action: "New source".
- Inside a drawer Cancel closes the drawer by itself. `onCancel` is for the full page.
- Any state works: Formik, React Hook Form, `useState`. Fields are controlled inputs.
- `readOnly` turns the same form into a review screen. Do not build a second one.

## Sections and fields

1. The first section holds what the item cannot exist without. Its title is "General" or the subject.
2. One section is one topic, two to seven fields. Never nest sections or put a `Card` inside.
3. Rare settings go last, `collapsible defaultCollapsed`. A section with a required field is never collapsed.
4. Fields that depend on an earlier choice: `disabled` with `disabledMessage` on their section.
5. Names, long lists and texts take a full row. `FormGrid` is for two or three short related fields.

| Value | Field |
| --- | --- |
| Short text, number, URL | `Input`; units in `prefix` or `suffix` |
| Long text | `Textarea` |
| One of up to ~15 fixed options | `Select` |
| One of two to four short options | `ToggleGroup` |
| One or several with search | `EntityMultiSelectField` |
| Several from a hierarchy | `EntityTreeMultiSelectField` |
| Free list of words or domains | `EntityMultiSelectField allowCreate hideDropdown` |
| Yes or no | `Switch` |
| Share of 100 | `RangeSlider` |
| Date, period | `DatePicker`, `DateRangePicker` |
| Read-only value to copy | `CopyInput` |

Label every field. `hint` explains a consequence or a format, not the label again. Show an error after the
field was touched, and write what to do: "Enter a full address, https://…".

Run and pause are actions of the list or of the detail page, not fields of the form.

## Both ways to open, Next.js

```text
app/(control)/layout.tsx                          AppLayout with modal={modal}
app/(control)/@modal/default.tsx                  returns null, required
app/(control)/@modal/(...)sources/[id]/edit/page.tsx   RightDrawer + SourceEditContent
app/(control)/sources/[id]/edit/page.tsx          FormLayout + SourceEditContent
```

- The drawer closes with `router.back()`. The page leaves with `router.push("/sources")`.
- Intercept from the root with `(...)`. Relative `(..)` with route groups renders the form twice.
- Open with links: `<Button href="/sources/7/edit">`. A `router.push` works the same way.

```tsx
"use client";

import { RightDrawer } from "@geniusrabbit/cui";
import { useRouter } from "next/navigation";
import { use } from "react";
import { SourceEditContent } from "@/components/sources/source-edit-content";

export default function EditSourceDrawer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const close = () => router.back();

  return (
    <RightDrawer open title={`Edit source ${id}`} onClose={close}>
      <SourceEditContent id={id} onDone={close} onCancel={close} />
    </RightDrawer>
  );
}
```

With React Router keep the page under the drawer in `location.state`. The code is in the files of the
[Application](#/layouts/app) page.

## Checklist

- [ ] Shell, content, form are separate; page and drawer share the content
- [ ] The form has no requests, no router and no notifications
- [ ] Both ways work: a link and a reload of the same URL
- [ ] Field errors at the fields, the request error in `error`
- [ ] `submitting` blocks a second submit
- [ ] After saving: notification, back to where the user was, the list is fresh
