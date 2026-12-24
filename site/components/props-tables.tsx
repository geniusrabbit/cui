import { AdvancedTable } from "@geniusrabbit/cui";
import api from "../generated/api.json";

type Prop = { name: string; type: string; required: boolean; default?: string; doc?: string };

/** Doc comments mark code with backticks. */
function DocText({ children = "" }: { children?: string }) {
  return children.split("`").map((part, index) =>
    index % 2 ? (
      <code key={index} className="font-mono text-foreground">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function PropsTables({ names }: { names: string[] }) {
  const components = names.flatMap((name) => api.components.filter((item) => item.name === name));
  if (components.length === 0) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Props</h2>
      {components.map((component) => (
        <div key={component.name} className="space-y-2">
          <h3 className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
            {component.name}
          </h3>
          {component.doc ? (
            <p className="text-sm text-slate-500 dark:text-muted">
              <DocText>{component.doc}</DocText>
            </p>
          ) : null}
          <AdvancedTable<Prop & { id: string }>
            rows={component.props.map((prop) => ({ ...(prop as Prop), id: prop.name }))}
            columns={[
              {
                id: "name",
                header: "Prop",
                cellClassName: "align-top whitespace-nowrap font-mono text-xs",
                render: (prop) => (
                  <>
                    {prop.name}
                    {prop.required ? (
                      <span className="text-red-500 dark:text-red-400" title="Required">
                        {" "}
                        *
                      </span>
                    ) : null}
                  </>
                ),
              },
              {
                id: "type",
                header: "Type",
                cellClassName: "align-top",
                render: (prop) => (
                  <span className="block min-w-48 max-w-sm whitespace-normal break-words font-mono text-xs text-slate-600 dark:text-slate-300">
                    {prop.type}
                  </span>
                ),
              },
              {
                id: "default",
                header: "Default",
                cellClassName: "align-top whitespace-nowrap font-mono text-xs",
                render: (prop) => prop.default ?? "",
              },
              {
                id: "doc",
                header: "Notes",
                cellClassName: "align-top",
                render: (prop) => (
                  <span className="block min-w-56 whitespace-normal text-xs text-slate-600 dark:text-slate-300">
                    <DocText>{prop.doc}</DocText>
                  </span>
                ),
              },
            ]}
          />
          {component.native ? (
            <p className="text-xs text-slate-500 dark:text-muted">
              Also takes the attributes of its HTML element.
            </p>
          ) : null}
        </div>
      ))}
    </section>
  );
}
