import { StatCard, StatGrid } from "@geniusrabbit/cui";

export default function Figures() {
  return (
    <StatGrid>
      <StatCard title="Clicks" value="48,210" trend={{ value: 12.4, label: "vs last week" }} />
      <StatCard title="Spend" value="$1,204" trend={{ value: -3.1, label: "vs last week" }} />
      <StatCard title="Conversions" loading />
      <StatCard title="Revenue" unavailable />
    </StatGrid>
  );
}
