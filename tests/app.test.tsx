import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import {
  AppLayout,
  DetailLayout,
  EMPTY_VALUE_PLACEHOLDER,
  StatCard,
  UserMenu,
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

test("the user menu switches accounts and signs out", async () => {
  const onAccountSelect = vi.fn();
  const onSignOut = vi.fn();
  const { user } = renderCui(
    <AppLayout
      sections={[]}
      sidebarFooter={
        <UserMenu
          name="alex@example.com"
          subtitle="Traffic Desk"
          accounts={[{ id: "2", name: "Northwind Media" }]}
          onAccountSelect={onAccountSelect}
          actions={[{ id: "settings", label: "Settings", href: "/settings" }]}
          onSignOut={onSignOut}
        />
      }
    >
      content
    </AppLayout>,
  );
  const trigger = screen.getByRole("button", { name: "alex@example.com" });

  await user.click(trigger);
  expect(screen.getByLabelText("Current account")).toHaveTextContent("Traffic Desk");
  expect(screen.getByRole("link", { name: "Settings" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Switch to Northwind Media" }));
  expect(onAccountSelect).toHaveBeenCalledWith("2");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  await user.click(trigger);
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(onSignOut).toHaveBeenCalledOnce();
});
