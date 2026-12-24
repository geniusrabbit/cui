import {
  ChartGrid,
  DashboardIcon,
  DashboardLayout,
  DateRangePicker,
  StatCard,
  StatGrid,
  TableRefreshButton,
} from "@geniusrabbit/cui";
import { ChartCard } from "@geniusrabbit/cui/charts";
import { useState } from "react";
import { useDailyStats, type DailyPoint } from "../data";

const number = new Intl.NumberFormat("en");
const money = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const sum = (points: DailyPoint[], key: "clicks" | "conversions" | "spend") =>
  points.reduce((total, point) => total + point[key], 0);

export function DashboardPage() {
  const [period, setPeriod] = useState({ start: "2026-11-25", end: "2026-12-24" });
  const { points, loading, refetch } = useDailyStats(period.start, period.end);
  const clicks = sum(points, "clicks");
  const conversions = sum(points, "conversions");
  const spend = sum(points, "spend");

  return (
    <DashboardLayout
      title="Dashboard"
      icon={<DashboardIcon />}
      toolbar={
        <>
          <TableRefreshButton onRefresh={refetch} loading={loading} />
          <DateRangePicker
            value={period}
            onChange={setPeriod}
            presets="default"
            allowEmptyStart={false}
            allowEmptyEnd={false}
            dimPastDates={false}
          />
        </>
      }
    >
      <StatGrid>
        <StatCard title="Clicks" value={number.format(clicks)} loading={loading} />
        <StatCard title="Conversions" value={number.format(conversions)} loading={loading} />
        <StatCard
          title="Conversion rate"
          value={clicks ? `${((conversions / clicks) * 100).toFixed(2)}%` : null}
          loading={loading}
        />
        <StatCard title="Spend" value={money.format(spend)} loading={loading} />
      </StatGrid>

      <ChartCard
        title="Clicks"
        description="By day"
        data={points}
        series={[{ key: "clicks", name: "Clicks" }]}
        scale="linear"
        loading={loading}
      />

      <ChartGrid>
        <ChartCard
          title="Conversions"
          description="By day"
          type="line"
          data={points}
          series={[{ key: "conversions", name: "Conversions" }]}
          scale="linear"
          loading={loading}
        />
        <ChartCard
          title="Spend"
          description="By day, USD"
          type="bar"
          data={points}
          series={[{ key: "spend", name: "Spend" }]}
          scale="linear"
          loading={loading}
        />
      </ChartGrid>
    </DashboardLayout>
  );
}
