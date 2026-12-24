import { Callout, Spinner, useNotification } from "@geniusrabbit/cui";
import { useState } from "react";
import { emptySource, sourcesApi, useSource, type SourceInput } from "../data";
import { SourceForm } from "./source-form";

type SourceEditContentProps = {
  /** Omit to create a source. */
  id?: string;
  onDone: () => void;
  onCancel: () => void;
};

/** Loads and saves. Shared by the page and the drawer. */
export function SourceEditContent({ id, onDone, onCancel }: SourceEditContentProps) {
  const { source, loading } = useSource(id ?? "");
  const { notify } = useNotification();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  if (id && !source) {
    return loading ? <Spinner /> : <Callout>Source {id} was not found.</Callout>;
  }

  async function save(values: SourceInput) {
    setSubmitting(true);
    setError(undefined);
    try {
      await sourcesApi.save(id, values);
      notify({ title: id ? "Changes saved" : "Source created" });
      onDone();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the source.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SourceForm
      initialValues={source ?? emptySource}
      submitLabel={id ? undefined : "New source"}
      submitting={submitting}
      error={error}
      onSubmit={save}
      onCancel={onCancel}
    />
  );
}
