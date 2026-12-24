# Sign-in and service pages

Pages that live outside `AppLayout`: there is no session yet, or no working server.

| Page | Layout and content |
| --- | --- |
| Sign-in, registration, password reset | `AuthLayout` with `AuthForm` |
| "Check your inbox", expired link, "connected" | `AuthLayout` with `AuthMessage` |
| Access for an MCP client or an OAuth application | `AuthLayout` with a sign-in `AuthForm`, then `ConnectAppForm` |
| 404, 500, 502, 503, 504, maintenance | `StatusPage` |

References: [Sign-in](#/layouts/auth), [Connect an application](#/layouts/connect),
[Errors and maintenance](#/layouts/status).

## Sign-in

```tsx
<AuthLayout
  brand={<><LogoIcon /> Traffic Desk</>}
  title="Welcome back"
  description="Sign in to your account"
  promo={promo}
  footer={<>Don’t have an account? <Link href="/auth/register">Create account</Link></>}
>
  <AuthForm
    submitLabel="Sign in"
    submitting={loading}
    error={error}
    notice={sessionExpired ? "Your session has ended. Sign in again to continue." : undefined}
    extra={<Link href="/auth/forgot-password">Forgot password?</Link>}
    onSubmit={signIn}
  >
    <Input label="Email" type="email" autoComplete="email" required {...email} />
    <Input label="Password" type="password" autoComplete="current-password" required {...password} />
  </AuthForm>
</AuthLayout>
```

- `promo` is the same on all sign-in pages, or absent on all. `ConnectAppForm` goes without it.
- Links in `footer` and `extra` get their color from the layout. Pass a plain `Link`.
- A captcha goes last among the fields; block the button with `submitDisabled` until it is solved.
- `autoComplete` is `current-password` on sign-in and `new-password` on registration and reset.
- After sign-in return to the address the user came for. Accept only a path of your own site.
- Reset answers the same for a known and an unknown email. A wrong email and a wrong password give one error.

## Connecting an application

An MCP client sends the browser to this page with a signed request in the URL.

1. Load the details of the request. If it has expired, show `AuthMessage variant="warning"`.
2. No session: show the sign-in form on the same page, with the title "Connect …". Keep the request.
3. Session: show `ConnectAppForm` with the accounts of the user.
4. "Allow" or "Deny" goes to the server. Open the address it returns.

```tsx
<ConnectAppForm
  app={{ name: request.clientName || request.clientId, logoUrl: request.logoUri }}
  redirectUri={request.redirectUri}
  permissions={request.scopes.map(describeScope)}
  user={{ name: user.email }}
  onUserChange={signOutAndReturn}
  accounts={accounts}
  accountId={accountId}
  onAccountChange={setAccountId}
  onAllow={() => decide(true)}
  onDeny={() => decide(false)}
  submitting={sending}
  error={error}
/>
```

- `redirectUri` is the one the server checked, not a parameter read from the URL.
- Describe scopes in words. "Create and change campaigns", not `campaign.write`.
- An account without the right to connect applications stays in the list as `disabled`, with the reason in
  `description`.
- Start with `accountId={null}` when there are several accounts. With one account preselect it. The click on
  "Allow" is always needed.
- Forbid showing this page in a frame: `Content-Security-Policy: frame-ancestors 'none'`.

## Errors and maintenance

```tsx
<StatusPage kind={404} homeHref="/dashboard" />
<StatusPage kind={500} homeHref="/dashboard" onRetry={reset} details={error.digest} />
<StatusPage kind="maintenance" brand={brand} description="We are back at 14:00 UTC." />
```

- Texts are built in, in both languages. `title` and `description` replace them.
- Inside `AppLayout` the page keeps the menu and the header. Outside it fills the window; pass `brand`.
- In Next.js: `not-found.tsx` and `error.tsx` of the signed-in area, the same two files at the root, and
  `global-error.tsx`.
- A missing entity is a 404 of the page, not a red `Callout`. A failed request of a list is a `Callout`.
- `details` is a request ID. Never show the text of an exception.
- 502, 503, 504 and maintenance are often shown when the application itself is down. Render them to files at
  build time and give them to the web server:

```tsx
import { readFileSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { StatusPage, THEME_INIT_SCRIPT } from "@geniusrabbit/cui";

const css = readFileSync("node_modules/@geniusrabbit/cui/dist/styles.css", "utf8");
for (const kind of [502, 503, 504, "maintenance"] as const) {
  const body = renderToStaticMarkup(<StatusPage kind={kind} brand="Traffic Desk" />);
  writeFileSync(
    `public/${kind}.html`,
    `<!doctype html><html lang="en"><head><meta charset="utf-8">` +
      `<meta name="viewport" content="width=device-width"><title>Traffic Desk</title>` +
      `<script>${THEME_INIT_SCRIPT}</script><style>${css}</style></head><body>${body}</body></html>`,
  );
}
```

  Buttons do nothing in such a file. Pass links in `actions`, not `onRetry`. Answer with the real status code,
  and with `Retry-After` for 503.

## Checklist

- [ ] The page is outside `AppLayout`, except errors of the signed-in area.
- [ ] `autoComplete` is set on every field of a sign-in form.
- [ ] The host of the application is visible before "Allow".
- [ ] Every error page has a way out.
- [ ] Both themes and phone width look right.
