import type { IconProps } from "./types";

export function PlayIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 3L13 8L4 13Z" />
    </svg>
  );
}

export function PauseIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 3A1.5 1.5 0 003 4.5v7A1.5 1.5 0 004.5 13h1A1.5 1.5 0 007 11.5v-7A1.5 1.5 0 005.5 3h-1zM10.5 3A1.5 1.5 0 009 4.5v7A1.5 1.5 0 0010.5 13h1A1.5 1.5 0 0013 11.5v-7A1.5 1.5 0 0011.5 3h-1z" />
    </svg>
  );
}

export function TriangleRightFilledIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M7 5.5v9a.6.6 0 00.93.5l6.6-4.5a.6.6 0 000-1L7.93 5a.6.6 0 00-.93.5z" />
    </svg>
  );
}

export function ScrollTopIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 3.5h9" />
      <path d="M8 13V6.5" />
      <path d="M5 9.25L8 6.25 11 9.25" />
    </svg>
  );
}

export function ChevronUpIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M7.47 4.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 11-1.06 1.06L8 6.06 4.28 9.78a.75.75 0 01-1.06-1.06l4.25-4.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ChevronDownIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M8.53 11.78a.75.75 0 01-1.06 0L3.22 7.53a.75.75 0 011.06-1.06L8 10.44l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ChevronLeftIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M10.78 3.22a.75.75 0 010 1.06L7.06 8l3.72 3.72a.75.75 0 11-1.06 1.06l-4.25-4.25a.75.75 0 010-1.06l4.25-4.25a.75.75 0 011.06 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ChevronRightIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M5.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L8.94 8 5.22 4.28a.75.75 0 010-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function GripIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <circle cx="6" cy="3.5" r="1.15" />
      <circle cx="10" cy="3.5" r="1.15" />
      <circle cx="6" cy="8" r="1.15" />
      <circle cx="10" cy="8" r="1.15" />
      <circle cx="6" cy="12.5" r="1.15" />
      <circle cx="10" cy="12.5" r="1.15" />
    </svg>
  );
}

export function SortIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M7.47 3.72a.75.75 0 011.06 0l2.25 2.25a.75.75 0 11-1.06 1.06L8 5.06 5.78 7.03a.75.75 0 01-1.06-1.06l2.25-2.25z"
        clipRule="evenodd"
      />
      <path
        fillRule="evenodd"
        d="M8.53 12.28a.75.75 0 01-1.06 0L5.22 10.03a.75.75 0 011.06-1.06L8 10.94l1.72-1.72a.75.75 0 111.06 1.06l-2.25 2.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ExpandAllIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 3.75L8 7.25 11.5 3.75" />
      <path d="M4.5 8.75L8 12.25 11.5 8.75" />
    </svg>
  );
}

export function DrawerLayoutIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.25" />
      <path d="M9.25 2.25v11.5" />
    </svg>
  );
}

export function FullscreenLayoutIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 2.75H2.75V6" />
      <path d="M10 2.75h3.25V6" />
      <path d="M13.25 10v3.25H10" />
      <path d="M2.75 10v3.25H6" />
    </svg>
  );
}

export function ModalLayoutIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1.25" />
      <rect x="4.25" y="4.25" width="7.5" height="7.5" rx="1" />
    </svg>
  );
}

export function CollapseAllIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 7.25L8 3.75 11.5 7.25" />
      <path d="M4.5 12.25L8 8.75 11.5 12.25" />
    </svg>
  );
}
