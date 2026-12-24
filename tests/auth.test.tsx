import { screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import {
  AppLayout,
  AuthForm,
  AuthLayout,
  ConnectAppForm,
  Input,
  StatusPage,
} from "@geniusrabbit/cui";
import { renderCui } from "./render";

test("the sign-in form submits only with required fields filled in", async () => {
  const onSubmit = vi.fn();
  const { user } = renderCui(
    <AuthLayout title="Welcome back">
      <AuthForm submitLabel="Sign in" onSubmit={onSubmit}>
        <Input label="Password" type="password" required />
      </AuthForm>
    </AuthLayout>,
  );
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(onSubmit).not.toHaveBeenCalled();

  await user.type(screen.getByLabelText(/Password/), "secret");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(onSubmit).toHaveBeenCalledOnce();
});

function Connect({ onAllow }: { onAllow: (id: string | null) => void }) {
  const [accountId, setAccountId] = useState<string | null>(null);
  return (
    <ConnectAppForm
      app={{ name: "Claude" }}
      redirectUri="https://claude.ai/callback?x=1"
      user={{ name: "alex@example.com" }}
      accounts={[
        { id: "1", name: "Traffic Desk" },
        { id: "2", name: "Bluebird Apps", disabled: true },
      ]}
      accountId={accountId}
      onAccountChange={setAccountId}
      onAllow={() => onAllow(accountId)}
      onDeny={() => {}}
    />
  );
}

test("an application gets access only after an account is chosen", async () => {
  const onAllow = vi.fn();
  const { user } = renderCui(<Connect onAllow={onAllow} />);

  expect(screen.getByText("Access goes to claude.ai")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Allow" })).toBeDisabled();
  expect(screen.getByRole("radio", { name: "Bluebird Apps" })).toBeDisabled();

  await user.click(screen.getByRole("radio", { name: "Traffic Desk" }));
  await user.click(screen.getByRole("button", { name: "Allow" }));
  expect(onAllow).toHaveBeenCalledWith("1");
});

test("a status page keeps the menu inside the application", () => {
  renderCui(
    <AppLayout sections={[{ title: "Traffic", items: [{ label: "Sources", href: "/sources" }] }]}>
      <StatusPage kind={404} homeHref="/" />
    </AppLayout>,
    { locale: "ru" },
  );
  expect(screen.getByRole("link", { name: "Sources" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: "Страница не найдена" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
});

test("a status page renders to a static file without a provider", () => {
  const html = renderToStaticMarkup(<StatusPage kind={503} brand="Traffic Desk" />);
  expect(html).toContain("The service is temporarily unavailable");
});
