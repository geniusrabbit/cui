import type { IconProps } from "./types";

export function PencilIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M11.25 2.75 13 4.5l-7 7-2.75.75.75-2.75 7-7z" />
      <path d="M9.75 4.25 12 6.5" />
    </svg>
  );
}

export function VirusCheckIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 1.75 13.25 3.5v4.1c0 3.15-2.15 5.35-5.25 6.65C4.9 12.95 2.75 10.75 2.75 7.6V3.5L8 1.75z" />
      <path d="M5.75 8.1 7.2 9.5l3.05-3.2" />
    </svg>
  );
}

export function TrashIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2.75 4h10.5" />
      <path d="M6 4V3.25A.75.75 0 0 1 6.75 2.5h2.5a.75.75 0 0 1 .75.75V4" />
      <path d="M4.25 4.5 5 13.25a.75.75 0 0 0 .75.75h4.5a.75.75 0 0 0 .75-.75L12.25 4.5" />
      <path d="M6.75 7v4.25" />
      <path d="M9.25 7v4.25" />
    </svg>
  );
}

export function EllipsisIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <circle cx="3" cy="8" r="2" />
      <circle cx="8" cy="8" r="2" />
      <circle cx="13" cy="8" r="2" />
    </svg>
  );
}

export function DownloadIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 2.5v7" />
      <path d="M5 7l3 3 3-3" />
      <path d="M2.75 11.5v.75a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-.75" />
    </svg>
  );
}

export function PrintIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.25 6.5V2.75h7.5V6.5" />
      <path d="M4.25 11.5H3.5A1.75 1.75 0 0 1 1.75 9.75v-2A1.75 1.75 0 0 1 3.5 6h9a1.75 1.75 0 0 1 1.75 1.75v2a1.75 1.75 0 0 1-1.75 1.75h-.75" />
      <path d="M4.25 9.75h7.5v3.5h-7.5v-3.5z" />
      <path d="M11.25 8.25h.01" />
    </svg>
  );
}

export function PlusIcon({ className, ...props }: IconProps) {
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
      <path d="M8 2.75v10.5" />
      <path d="M2.75 8h10.5" />
    </svg>
  );
}

export function CopyIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="5.25" y="5.25" width="8" height="8" rx="1.25" />
      <path d="M10.75 5.25V3.75A1.25 1.25 0 0 0 9.5 2.5H3.75A1.25 1.25 0 0 0 2.5 3.75V9.5a1.25 1.25 0 0 0 1.25 1.25h1.5" />
    </svg>
  );
}

export function TransferIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2.5 5.5h8.5" />
      <path d="M8.5 2.75 11.5 5.5 8.5 8.25" />
      <path d="M13.5 10.5H5" />
      <path d="M7.5 7.75 4.5 10.5 7.5 13.25" />
    </svg>
  );
}
