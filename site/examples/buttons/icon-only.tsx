import { Button, DownloadIcon, PencilIcon, Tooltip } from "@geniusrabbit/cui";

export default function IconOnlyButton() {
  return (
    <div className="flex items-center gap-1">
      <Tooltip content="Edit">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label="Edit"
          startIcon={<PencilIcon className="h-4 w-4" />}
        />
      </Tooltip>
      <Tooltip content="Download report">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label="Download report"
          startIcon={<DownloadIcon className="h-4 w-4" />}
        />
      </Tooltip>
    </div>
  );
}
