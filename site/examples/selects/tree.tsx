import { EntityTreeMultiSelectField } from "@geniusrabbit/cui";
import { useState } from "react";

const categories = [
  {
    value: "sports",
    label: "Sports",
    children: [
      { value: "football", label: "Football" },
      { value: "tennis", label: "Tennis" },
    ],
  },
  {
    value: "tech",
    label: "Technology",
    children: [
      { value: "phones", label: "Phones" },
      { value: "software", label: "Software" },
    ],
  },
];

export default function Categories() {
  const [value, setValue] = useState<string | string[]>(["tennis"]);

  return (
    <div className="max-w-xl">
      <EntityTreeMultiSelectField
        multiple
        label="Categories"
        options={categories}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}
