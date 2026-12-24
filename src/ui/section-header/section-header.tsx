import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from "../../lib/cn";

export type SectionHeaderProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

export function SectionHeader({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between gap-4', className)} {...props}>
      <div className="flex items-center gap-3 min-w-0">
        {icon ? (
          <span className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-border text-ink-600 dark:text-border-strong">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-sm text-muted">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="flex-shrink-0">{action}</div> : null}
    </div>
  );
}
