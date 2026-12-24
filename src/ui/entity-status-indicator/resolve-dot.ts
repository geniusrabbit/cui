export type EntityStatusDotTone = "gray" | "red" | "amber" | "green";

export type EntityStatusDotKey =
  | "PENDING"
  | "REJECTED"
  | "ACTIVE"
  | "PAUSED"
  | "UNKNOWN";

export type ResolvedEntityStatusDot = {
  tone: EntityStatusDotTone;
  pulse: boolean;
  /** i18n key under `status.*` (Pending / Rejected / Active / Paused). */
  key: EntityStatusDotKey;
};

/** Approve → active cascade shared by EntityStatusIndicator and StatusSignal. */
export function resolveEntityStatusDot(
  status: string,
  active: string,
): ResolvedEntityStatusDot {
  const approval = status.toUpperCase();
  const runState = active.toUpperCase();

  if (approval === "PENDING") {
    return { tone: "gray", pulse: false, key: "PENDING" };
  }
  if (approval === "REJECTED") {
    return { tone: "red", pulse: false, key: "REJECTED" };
  }
  if (approval === "APPROVED") {
    if (runState === "ACTIVE") {
      return { tone: "green", pulse: true, key: "ACTIVE" };
    }
    return { tone: "amber", pulse: false, key: "PAUSED" };
  }

  return { tone: "gray", pulse: false, key: "UNKNOWN" };
}
