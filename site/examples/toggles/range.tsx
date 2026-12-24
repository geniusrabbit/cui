import { RangeSlider } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Weight() {
  const [weight, setWeight] = useState(40);

  return (
    <div className="max-w-md">
      <RangeSlider
        label="Traffic share"
        hint="The rest goes to other sources"
        value={weight}
        onChange={setWeight}
        step={5}
      />
    </div>
  );
}
