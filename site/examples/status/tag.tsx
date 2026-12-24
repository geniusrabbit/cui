import { Tag } from "@geniusrabbit/cui";

export default function Tags() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag>News</Tag>
      <Tag>Sports</Tag>
      <Tag variant="ghost">Local</Tag>
    </div>
  );
}
