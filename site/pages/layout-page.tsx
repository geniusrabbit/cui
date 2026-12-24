import {
  Button,
  GeneralLayout,
  navigationIcons,
  Tabs,
  ToggleGroup,
  type NavigationIconName,
} from "@geniusrabbit/cui";
import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { CodeBlock } from "../components/code-block";
import { PropsTables } from "../components/props-tables";
import { getDemoSource, layouts } from "../registry";

export function LayoutPage() {
  const { id } = useParams();
  const [width, setWidth] = useState<"desktop" | "phone">("desktop");
  const [demo, setDemo] = useState<string | null>(null);
  const layout = layouts.find((item) => item.id === id);
  if (!layout) return <Navigate to={`/layouts/${layouts[0].id}`} replace />;
  const Icon = navigationIcons[layout.icon as NavigationIconName];
  const states = typeof layout.demo === "string" ? [{ label: "", path: layout.demo }] : layout.demo;
  const demoUrl = `#${states.find((state) => state.path === demo)?.path ?? states[0].path}`;

  return (
    <GeneralLayout title={layout.title} icon={<Icon />}>
      <div className="space-y-8">
        <p className="max-w-3xl text-sm text-muted">{layout.description}</p>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {states.length > 1 ? (
              <ToggleGroup
                value={demoUrl.slice(1)}
                onChange={setDemo}
                options={states.map((state) => ({ value: state.path, label: state.label }))}
              />
            ) : null}
            <ToggleGroup
              value={width}
              onChange={setWidth}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "phone", label: "Phone" },
              ]}
            />
            <Button variant="ghost" size="sm" onClick={() => window.open(demoUrl, "_blank")}>
              Open full page
            </Button>
          </div>
          <iframe
            key={demoUrl}
            title={`${layout.title} demo`}
            src={demoUrl}
            className="mx-auto block h-[44rem] rounded-lg border border-border bg-background"
            style={{ width: width === "phone" ? 390 : "100%" }}
          />
        </section>

        <section className="max-w-3xl space-y-3">
          <h2 className="text-base font-semibold text-foreground">Rules</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700 dark:text-ink-300">
            {layout.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <section className="max-w-5xl space-y-3">
          <h2 className="text-base font-semibold text-foreground">Code</h2>
          <Tabs
            tabs={layout.files.map((file) => ({
              id: file,
              label: file,
              content: <CodeBlock source={getDemoSource(file)} />,
            }))}
            contentClassName="pt-3"
          />
        </section>

        <div className="max-w-5xl">
          <PropsTables names={layout.api} />
        </div>
      </div>
    </GeneralLayout>
  );
}
