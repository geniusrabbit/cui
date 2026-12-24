import { GeneralLayout, navigationIcons, type NavigationIconName } from "@geniusrabbit/cui";
import { Navigate, useParams } from "react-router";
import { ExampleBlock } from "../components/example-block";
import { PropsTables } from "../components/props-tables";
import { groups } from "../registry";

export function ComponentsPage() {
  const { id } = useParams();
  const group = groups.find((item) => item.id === id);
  if (!group) return <Navigate to={`/components/${groups[0].id}`} replace />;
  const Icon = navigationIcons[group.icon as NavigationIconName];

  return (
    <GeneralLayout title={group.title} icon={<Icon />}>
      <div className="max-w-5xl space-y-10">
        <p className="text-sm text-slate-500 dark:text-muted">{group.description}</p>
        {group.examples.map((example) => (
          <ExampleBlock key={example.file} groupId={group.id} example={example} />
        ))}
        <PropsTables names={group.api} />
      </div>
    </GeneralLayout>
  );
}
