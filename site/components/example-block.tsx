import { cn } from "@geniusrabbit/cui";
import { getExample, type Example } from "../registry";
import { CodeBlock } from "./code-block";

type ExampleBlockProps = { groupId: string; example: Example };

export function ExampleBlock({ groupId, example }: ExampleBlockProps) {
  const { Component, source } = getExample(groupId, example.file);

  return (
    <article className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-foreground">{example.title}</h2>
        {example.description ? (
          <p className="mt-1 text-sm text-muted">{example.description}</p>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <div className={cn("bg-background", example.flush ? "p-3" : "p-6")}>
          <Component />
        </div>
        <details className="group border-t border-border bg-surface">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-ink-700 transition-colors marker:content-none hover:bg-background dark:text-ink-300 dark:hover:bg-surface-hover [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="text-subtle transition-transform group-open:rotate-90"
              >
                ▸
              </span>
              Usage code
            </span>
          </summary>
          <div className="border-t border-border">
            <CodeBlock source={source} />
          </div>
        </details>
      </div>
    </article>
  );
}
