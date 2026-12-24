import { FormLayout, RightDrawer, RtbSourceIcon } from "@geniusrabbit/cui";
import { useNavigate, useParams } from "react-router";
import { useSource } from "../data";
import { SourceEditContent } from "./source-edit-content";

const listUrl = "/demo/sources";

/** Direct link or reload. */
export function SourceCreatePage() {
  const navigate = useNavigate();
  const close = () => navigate(listUrl);

  return (
    <FormLayout title="New source" icon={<RtbSourceIcon />}>
      <SourceEditContent onDone={close} onCancel={close} />
    </FormLayout>
  );
}

export function SourceEditPage() {
  const { id = "" } = useParams();
  const { source } = useSource(id);
  const navigate = useNavigate();
  const close = () => navigate(listUrl);
  const title = source?.title ?? `Source ${id}`;

  return (
    <FormLayout
      title={title}
      icon={<RtbSourceIcon />}
      breadcrumbs={[{ label: "Sources", href: listUrl }, { label: title }]}
    >
      <SourceEditContent id={id} onDone={close} onCancel={close} />
    </FormLayout>
  );
}

/** Link from inside the application. Going back closes the drawer and keeps the list state. */
export function SourceCreateDrawer() {
  const navigate = useNavigate();
  const close = () => navigate(-1);

  return (
    <RightDrawer open title="New source" onClose={close}>
      <SourceEditContent onDone={close} onCancel={close} />
    </RightDrawer>
  );
}

export function SourceEditDrawer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const close = () => navigate(-1);

  return (
    <RightDrawer open title={`Edit source ${id}`} onClose={close}>
      <SourceEditContent id={id} onDone={close} onCancel={close} />
    </RightDrawer>
  );
}
