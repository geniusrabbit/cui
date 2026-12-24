import { CopyInput } from "@geniusrabbit/cui";

export default function CopyValue() {
  return (
    <div className="max-w-2xl">
      <CopyInput label="Postback URL" value="https://api.example.com/postback?click_id={click_id}" />
    </div>
  );
}
