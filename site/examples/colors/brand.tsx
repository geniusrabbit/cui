import { Button } from "@geniusrabbit/cui";
import { type CSSProperties } from "react";

const brand = {
  "--primary": "#0f766e",
  "--primary-hover": "#115e59",
  "--primary-foreground": "#ffffff",
} as CSSProperties;

export default function Brand() {
  return (
    <div style={brand} className="flex items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
    </div>
  );
}
