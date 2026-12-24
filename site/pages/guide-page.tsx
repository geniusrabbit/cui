import { GeneralLayout, navigationIcons, type NavigationIconName } from "@geniusrabbit/cui";
import { Navigate, useParams } from "react-router";
import { CopyButton } from "../components/copy-button";
import { getGuideSource, guides } from "../registry";

export function GuidePage() {
  const { id } = useParams();
  const guide = guides.find((item) => item.id === id);
  if (!guide) return <Navigate to={`/guides/${guides[0].id}`} replace />;
  const Icon = navigationIcons[guide.icon as NavigationIconName];
  const source = getGuideSource(guide.file);

  return (
    <GeneralLayout title={guide.title} icon={<Icon />}>
      <div className="max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-muted">
          <p>
            AI agents read this page from the package:{" "}
            <code className="font-mono text-xs">@geniusrabbit/cui/ai/{guide.file}</code>
          </p>
          <CopyButton text={source.code} label="Copy as Markdown" />
        </div>
        {/* Built from ai/*.md of this repository. */}
        <div className="markdown-content" dangerouslySetInnerHTML={{ __html: source.html }} />
      </div>
    </GeneralLayout>
  );
}
