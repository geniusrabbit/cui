export type ChromeBorder = boolean | "light" | "dark";

const DEFAULT_LIGHT = "border-border";
const DEFAULT_DARK = "dark:border-border";

/**
 * Outer chrome border. Off = no class (zero width), never `border-transparent`.
 * `"light"` / `"dark"` apply a 1px stroke only in that theme (`dark:border-0` / `border-0`).
 */
export function chromeBorderClass(
  border?: ChromeBorder,
  colors?: { light?: string; dark?: string },
): string | undefined {
  if (!border) return undefined;
  const light = colors?.light ?? DEFAULT_LIGHT;
  const dark = colors?.dark ?? DEFAULT_DARK;
  if (border === "light") return `border ${light} dark:border-0`;
  if (border === "dark") return `border-0 dark:border ${dark}`;
  return `border ${light} ${dark}`;
}

export function chromeBorderErrorClass(
  border?: ChromeBorder,
): string | undefined {
  if (!border) return undefined;
  if (border === "light") return "border-destructive-400 dark:border-0";
  if (border === "dark") return "border-0 dark:border-destructive-500";
  return "border-destructive-400 dark:border-destructive-500";
}
