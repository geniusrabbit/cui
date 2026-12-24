import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  AppLayout,
  DetailLayout,
  EMPTY_VALUE_PLACEHOLDER,
  StatCard,
  useConfirm,
} from "@geniusrabbit/cui";
import { useState } from "react";
import { renderCui } from "./render";

test("the menu marks the section of the current path", () => {
  renderCui(
    <AppLayout
      sections={[{ title: "Traffic", items: [{ label: "Sources", href: "/sources" }] }]}
    >
      <DetailLayout
        title="Digest"
        tabs={[
          { label: "Overview", href: "/sources/1", exact: true },
          { label: "Statistics", href: "/sources/1/statistics" },
        ]}
      >
        content
      </DetailLayout>
    </AppLayout>,
    { pathname: "/sources/1/statistics" },
  );
  const current = screen.getAllByRole("link").filter((link) => link.hasAttribute("aria-current"));
  expect(current.map((link) => link.getAttribute("href"))).toEqual([
    "/sources",
    "/sources/1/statistics",
  ]);
});

test("a failed figure is not shown as zero", () => {
  renderCui(<StatCard title="Clicks" value={0} unavailable />);
  expect(screen.queryByText("0")).not.toBeInTheDocument();
  expect(EMPTY_VALUE_PLACEHOLDER).not.toBe("");
});

test("useConfirm resolves with the answer", async () => {
  function Remove() {
    const { confirm } = useConfirm();
    const [answer, setAnswer] = useState<boolean>();
    return (
      <button onClick={async () => setAnswer(await confirm({ title: "Delete?", confirmLabel: "Yes" }))}>
        answer: {String(answer)}
      </button>
    );
  }
  const { user } = renderCui(<Remove />);
  await user.click(screen.getByRole("button", { name: /answer/ }));
  await user.click(screen.getByRole("button", { name: "Yes" }));
  expect(await screen.findByText("answer: true")).toBeInTheDocument();
});
