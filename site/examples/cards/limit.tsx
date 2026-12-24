import { LimitStatCard, remainingBudgetPercent } from "@geniusrabbit/cui";

export default function DailyBudget() {
  const budget = 500;
  const spent = 380;

  return (
    <div className="max-w-xs">
      <LimitStatCard
        label="Daily budget"
        value={`$${budget}`}
        sub={`$${spent} spent today`}
        remainingPercent={remainingBudgetPercent(budget, spent)}
      />
    </div>
  );
}
