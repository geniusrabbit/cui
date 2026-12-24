import { ChartGrid } from "@geniusrabbit/cui";
import { ChartCard } from "@geniusrabbit/cui/charts";

const series = [{ key: "clicks", name: "Clicks" }];

export default function ChartStates() {
  return (
    <ChartGrid>
      <ChartCard title="Loading" data={[]} series={series} height={160} loading />
      <ChartCard title="Failed to load" data={[]} series={series} height={160} unavailable />
    </ChartGrid>
  );
}
