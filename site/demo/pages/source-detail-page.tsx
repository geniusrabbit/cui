import {
  Callout,
  Card,
  DetailLayout,
  EntityStatusIndicator,
  KeyValueList,
  PencilIcon,
  RtbSourceIcon,
  Spinner,
  StatCard,
  StatGrid,
  Tag,
  TrashIcon,
  useConfirm,
} from "@geniusrabbit/cui";
import { ChartCard } from "@geniusrabbit/cui/charts";
import { useNavigate, useParams } from "react-router";
import { categoryOptions, sourcesApi, sourceTypes, useDailyStats, useSource, type Source } from "../data";

export function SourceDetailPage({ tab }: { tab: "overview" | "statistics" }) {
  const { id = "" } = useParams();
  const { source, loading } = useSource(id);
  const { confirm } = useConfirm();
  const navigate = useNavigate();
  const url = `/demo/sources/${id}`;

  if (!source) {
    return (
      <DetailLayout title={`Source ${id}`} icon={<RtbSourceIcon />}>
        {loading ? <Spinner /> : <Callout>Source {id} was not found.</Callout>}
      </DetailLayout>
    );
  }

  async function remove() {
    if (!(await confirm({ title: "Delete the source?", confirmLabel: "Delete" }))) return;
    await sourcesApi.remove([id]);
    navigate("/demo/sources");
  }

  return (
    <DetailLayout
      title={source.title}
      titleEdit={{ onCommit: (title) => sourcesApi.patch([id], { title }) }}
      icon={
        <EntityStatusIndicator status={source.status} active={source.active} size="sm">
          <RtbSourceIcon />
        </EntityStatusIndicator>
      }
      actions={[
        { id: "edit", label: "Edit", icon: <PencilIcon />, href: `${url}/edit` },
        {
          id: "delete",
          label: "Delete",
          icon: <TrashIcon />,
          destructive: true,
          separated: true,
          onClick: remove,
        },
      ]}
      tabs={[
        { label: "Overview", href: url, exact: true },
        { label: "Statistics", href: `${url}/statistics` },
      ]}
    >
      {tab === "overview" ? <Overview source={source} /> : <Statistics source={source} />}
    </DetailLayout>
  );
}

function Overview({ source }: { source: Source }) {
  return (
    <Card className="max-w-3xl">
      <KeyValueList
        entries={[
          { key: "URL", value: source.url },
          { key: "Type", value: sourceTypes.find((type) => type.value === source.type)?.label },
          {
            key: "Categories",
            value: (
              <span className="flex flex-wrap gap-1">
                {source.categories.map((category) => (
                  <Tag key={category}>
                    {categoryOptions.find((option) => option.value === category)?.label}
                  </Tag>
                ))}
              </span>
            ),
          },
          { key: "Price per click", value: `$${source.price}` },
          { key: "Clicks per day", value: source.dailyLimit || "No limit" },
          { key: "Updated", value: source.updatedAt },
        ]}
      />
    </Card>
  );
}

function Statistics({ source }: { source: Source }) {
  const { points, loading } = useDailyStats("2026-12-11", "2026-12-24");

  return (
    <div className="space-y-4">
      <StatGrid>
        <StatCard title="Clicks" value={source.clicks.toLocaleString("en")} />
        <StatCard title="Price per click" value={`$${source.price}`} />
      </StatGrid>
      <ChartCard
        title="Conversions"
        description="Last 14 days"
        data={points}
        series={[{ key: "conversions", name: "Conversions" }]}
        scale="linear"
        loading={loading}
      />
    </div>
  );
}
