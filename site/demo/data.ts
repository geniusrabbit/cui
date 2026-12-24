import { useCallback, useEffect, useState } from "react";

/** In-memory stand-in for the API of a real project. Everything resets on reload. */

export type SourceStatus = "PENDING" | "APPROVED" | "REJECTED";
export type SourceActive = "ACTIVE" | "PAUSED";

export type SourceInput = {
  title: string;
  url: string;
  type: string;
  categories: string[];
  dailyLimit: string;
  price: string;
  startDate: string;
  endDate: string;
  notifyOnLimit: boolean;
  notes: string;
};

export type Source = SourceInput & {
  id: string;
  status: SourceStatus;
  active: SourceActive;
  clicks: number;
  updatedAt: string;
};

export const sourceTypes = [
  { value: "web", label: "Website" },
  { value: "app", label: "Mobile app" },
  { value: "email", label: "Newsletter" },
];

export const categoryOptions = [
  "Automotive",
  "Education",
  "Entertainment",
  "Finance",
  "Games",
  "Health",
  "News",
  "Shopping",
  "Sports",
  "Travel",
].map((label) => ({ value: label.toLowerCase(), label }));

export const emptySource: SourceInput = {
  title: "",
  url: "",
  type: "web",
  categories: [],
  dailyLimit: "",
  price: "0.50",
  startDate: "",
  endDate: "",
  notifyOnLimit: true,
  notes: "",
};

const names = [
  "Morning Digest", "City Guide", "Weather Now", "Recipe Box", "Running Club", "Market Watch",
  "Play Store Weekly", "Travel Notes", "Home Repair", "Film Corner", "Language Lab", "Car Review",
  "Garden Diary", "Tech Brief", "Photo Walk", "Book Shelf", "Coffee Map", "Chess Arena",
  "Budget Planner", "Mountain Trails", "Music Radar", "Pet Care", "Science Today", "Kids Games",
  "Football Live", "Job Finder", "Design Weekly",
];

const statuses: SourceStatus[] = ["APPROVED", "APPROVED", "PENDING", "APPROVED", "REJECTED"];

let sources: Source[] = names.map((title, index) => {
  const slug = title.toLowerCase().replaceAll(" ", "-");
  const status = statuses[index % statuses.length];
  return {
    ...emptySource,
    id: String(101 + index),
    title,
    url: `https://${slug}.example.com`,
    type: sourceTypes[index % sourceTypes.length].value,
    categories: [categoryOptions[index % 10].value, categoryOptions[(index * 3 + 1) % 10].value],
    dailyLimit: String(500 + ((index * 370) % 4500)),
    price: (0.2 + ((index * 7) % 23) / 10).toFixed(2),
    startDate: "2026-11-01",
    status,
    active: status === "APPROVED" && index % 4 !== 3 ? "ACTIVE" : "PAUSED",
    clicks: status === "APPROVED" ? 1200 + ((index * 8317) % 96000) : 0,
    updatedAt: `2026-12-${String(23 - (index % 22)).padStart(2, "0")}`,
  };
});

const listeners = new Set<() => void>();
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

function update(next: Source[]) {
  sources = next;
  listeners.forEach((listener) => listener());
}

export type SourceSort = { columnId: string; direction: "asc" | "desc" };

export type SourceQuery = {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
  sort?: SourceSort;
};

function select({ search = "", status = "", page = 1, pageSize = 10, sort }: SourceQuery) {
  const needle = search.trim().toLowerCase();
  const found = sources.filter(
    (source) =>
      (!needle || `${source.id} ${source.title} ${source.url}`.toLowerCase().includes(needle)) &&
      (!status || source.status === status),
  );
  if (sort) {
    const key = sort.columnId as keyof Source;
    const sign = sort.direction === "asc" ? 1 : -1;
    found.sort(
      (a, b) => sign * String(a[key]).localeCompare(String(b[key]), "en", { numeric: true }),
    );
  }
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}

export const sourcesApi = {
  async save(id: string | undefined, input: SourceInput): Promise<Source> {
    await delay();
    if (sources.some((source) => source.id !== id && source.title === input.title)) {
      throw new Error("A source with this name already exists.");
    }
    const updatedAt = new Date().toISOString().slice(0, 10);
    const current = sources.find((source) => source.id === id);
    const saved: Source = current
      ? { ...current, ...input, updatedAt }
      : {
          ...input,
          id: String(Math.max(...sources.map((source) => Number(source.id))) + 1),
          status: "PENDING",
          active: "PAUSED",
          clicks: 0,
          updatedAt,
        };
    update(
      current
        ? sources.map((source) => (source.id === id ? saved : source))
        : [saved, ...sources],
    );
    return saved;
  },
  async patch(ids: string[], values: Partial<Source>) {
    await delay(150);
    update(sources.map((source) => (ids.includes(source.id) ? { ...source, ...values } : source)));
  },
  async remove(ids: string[]) {
    await delay(150);
    update(sources.filter((source) => !ids.includes(source.id)));
  },
};

/** Reads with a delay and re-reads after every change, like a query hook with a cache. */
function useQuery<T>(read: () => T, key: string) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    await delay();
    setData(read());
    setLoading(false);
    // `read` is a new function on every render; `key` describes what it reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void refetch();
    const listener = () => setData(read());
    listeners.add(listener);
    return () => void listeners.delete(listener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch]);

  return { data, loading, refetch };
}

export function useSources(query: SourceQuery) {
  const { data, loading, refetch } = useQuery(() => select(query), JSON.stringify(query));
  return { rows: data?.rows ?? [], total: data?.total ?? 0, loading, refetch };
}

export function useSource(id: string) {
  const { data, loading } = useQuery(() => sources.find((source) => source.id === id), id);
  return { source: data, loading };
}

export type DailyPoint = { date: string; clicks: number; conversions: number; spend: number };

/** Daily numbers for the period, the same ones for the same day. */
export function useDailyStats(start: string, end: string) {
  const { data, loading, refetch } = useQuery(() => {
    const points: DailyPoint[] = [];
    for (let day = new Date(start); day <= new Date(end); day.setDate(day.getDate() + 1)) {
      const index = Math.floor(day.getTime() / 86_400_000);
      const clicks = Math.round(9000 + 2600 * Math.sin(index / 3.5) + ((index * 719) % 1400));
      const conversions = Math.round(clicks * (0.031 + ((index * 13) % 9) / 1000));
      points.push({
        date: day.toISOString().slice(0, 10),
        clicks,
        conversions,
        spend: Math.round(clicks * 0.42),
      });
    }
    return points;
  }, `${start}:${end}`);
  return { points: data ?? [], loading, refetch };
}
