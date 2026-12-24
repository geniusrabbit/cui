import { ChartCard } from "@geniusrabbit/cui/charts";

const data = [
  { date: "2026-12-18", clicks: 8200, installs: 41 },
  { date: "2026-12-19", clicks: 9100, installs: 52 },
  { date: "2026-12-20", clicks: 7600, installs: 38 },
  { date: "2026-12-21", clicks: 6900, installs: 33 },
  { date: "2026-12-22", clicks: 9800, installs: 61 },
  { date: "2026-12-23", clicks: 10400, installs: 58 },
  { date: "2026-12-24", clicks: 9700, installs: 49 },
];

export default function FunnelChart() {
  return (
    <ChartCard
      title="Clicks and installs"
      type="line"
      data={data}
      series={[
        { key: "clicks", name: "Clicks" },
        { key: "installs", name: "Installs" },
      ]}
      scale="log2"
    />
  );
}
