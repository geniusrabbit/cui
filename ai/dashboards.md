# Dashboards

`DashboardLayout` answers "how are things going" at a glance. Working reference:
[Dashboard](#/layouts/dashboard).

```tsx
<DashboardLayout
  title="Dashboard"
  icon={<DashboardIcon />}
  toolbar={
    <>
      <TableRefreshButton onRefresh={refetch} loading={loading} />
      <DateRangePicker value={period} onChange={setPeriod} presets="default" dimPastDates={false} />
    </>
  }
>
  <StatGrid>
    <StatCard title="Clicks" value="48,210" trend={{ value: 12.4, label: "vs last week" }} />
    …
  </StatGrid>
  <ChartCard title="Clicks" data={points} series={[{ key: "clicks", name: "Clicks" }]} scale="linear" />
  <ChartGrid>
    <ChartCard … />
    <ChartCard … />
  </ChartGrid>
</DashboardLayout>
```

## Order

1. `toolbar`: refresh, period, then other filters. They apply to every card on the page. A card has no
   period of its own.
2. `StatGrid`: up to four figures, the most important first. Eight at most, in two rows.
3. One full-width `ChartCard` with the main figure over time.
4. `ChartGrid`: pairs of supporting charts.
5. A short `AdvancedTable` with the top rows, if it leads somewhere.

## Figures

- `value` is a formatted string: separators, currency, percent sign. `trend` is the change in percent;
  its label names the baseline.
- `loading` while waiting, `unavailable` when the request failed. Keep the card in place either way. A failed
  request never shows as 0.

## Charts

| Question | `type` |
| --- | --- |
| How did one total change over time | `area` |
| How do several series compare over time | `line` |
| How much per day, week or category | `bar` |

- **Set `scale` yourself.** Without it the chart starts on log₂. Pass `"linear"` for one series or series of
  the same size. Use `"log2"` when they differ by an order of magnitude, such as clicks and installs.
- One chart has one unit. Money and counts go to two charts.
- Up to four series. More than that is a table.
- `data` is one row per point, sorted by date, with every date of the period present. Send 0 for a day with
  no events.
- The title names the figure, `description` the unit or the period.
- `ChartCard` needs `recharts` in the project.

## Checklist

- [ ] One toolbar drives all cards
- [ ] Figures, main chart, details, in this order
- [ ] `scale` is set on every chart
- [ ] Loading and failed states keep the grid
