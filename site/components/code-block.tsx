import { CopyButton } from "./copy-button";

type CodeBlockProps = { source: { code: string; html: string } };

export function CodeBlock({ source }: CodeBlockProps) {
  return (
    <div className="relative">
      <div className="absolute right-2 top-2 z-10 rounded-md bg-white dark:bg-surface">
        <CopyButton text={source.code} />
      </div>
      {/* Highlighted at build time from files of this repository. */}
      <div
        className="markdown-content [&_pre.shiki]:my-0 [&_pre.shiki]:max-h-[36rem] [&_pre.shiki]:overflow-auto [&_pre.shiki]:p-4"
        dangerouslySetInnerHTML={{ __html: source.html }}
      />
    </div>
  );
}
