import {
  AuthForm,
  AuthLayout,
  AuthMessage,
  Button,
  CampaignIcon,
  DashboardIcon,
  Input,
  Link,
  LogoIcon,
  WalletIcon,
  type AuthPromo,
} from "@geniusrabbit/cui";
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

export const brand = (
  <>
    <LogoIcon />
    Traffic Desk
  </>
);

const promo: AuthPromo = {
  title: "All traffic in one panel",
  description: "Sources, limits and spend without spreadsheets.",
  points: [
    { icon: <DashboardIcon />, title: "Live figures", description: "Clicks and conversions as they happen." },
    { icon: <CampaignIcon />, title: "Sources under control", description: "Approve, pause and limit in one click." },
    { icon: <WalletIcon />, title: "Clear spend", description: "Every payment is explained down to a click." },
  ],
};

/** Imitates a request. The real page calls the API here and shows its error. */
function useDemoRequest() {
  const [loading, setLoading] = useState(false);
  const send = (done: () => void) => {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      done();
    }, 600);
  };
  return { loading, send };
}

/** Shared by the sign-in page and by the page that connects an application. */
export function SignInForm({ onSignedIn, notice }: { onSignedIn: () => void; notice?: ReactNode }) {
  const { loading, send } = useDemoRequest();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <AuthForm
      submitLabel="Sign in"
      submitting={loading}
      error={error}
      notice={notice}
      extra={<Link href="/demo/auth/forgot-password">Forgot password?</Link>}
      onSubmit={() => {
        setError("");
        send(() => (password === "wrong" ? setError("Invalid email or password") : onSignedIn()));
      }}
    >
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        hint="In this demo any password works except “wrong”"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
    </AuthForm>
  );
}

export function SignInPage() {
  const navigate = useNavigate();
  return (
    <AuthLayout
      brand={brand}
      promo={promo}
      title="Welcome back"
      description="Sign in to your account"
      footer={
        <>
          Don’t have an account? <Link href="/demo/auth/sign-up">Create account</Link>
        </>
      }
    >
      <SignInForm onSignedIn={() => navigate("/demo/dashboard")} />
    </AuthLayout>
  );
}

export function SignUpPage() {
  const { loading, send } = useDemoRequest();
  const [values, setValues] = useState({ email: "", account: "", password: "" });
  const [sent, setSent] = useState(false);
  const tooShort = values.password.length > 0 && values.password.length < 8;

  return (
    <AuthLayout
      brand={brand}
      promo={promo}
      title="Create account"
      description={sent ? undefined : "It takes a minute"}
      footer={
        <>
          Already have an account? <Link href="/demo/auth/sign-in">Sign in</Link>
        </>
      }
    >
      {sent ? (
        <AuthMessage
          title="Confirm your email"
          description={`Open the link we sent to ${values.email}.`}
        />
      ) : (
        <AuthForm
          submitLabel="Create account"
          submitting={loading}
          submitDisabled={tooShort}
          onSubmit={() => send(() => setSent(true))}
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
          />
          <Input
            label="Account name"
            autoComplete="organization"
            required
            value={values.account}
            onChange={(event) => setValues({ ...values, account: event.target.value })}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            error={tooShort ? "At least 8 characters" : undefined}
            value={values.password}
            onChange={(event) => setValues({ ...values, password: event.target.value })}
          />
        </AuthForm>
      )}
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { loading, send } = useDemoRequest();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <AuthLayout
      brand={brand}
      promo={promo}
      title="Reset password"
      description={sent ? undefined : "Enter your email to receive a reset link"}
      footer={
        <>
          Remember your password? <Link href="/demo/auth/sign-in">Sign in</Link>
        </>
      }
    >
      {sent ? (
        // The answer is the same for an unknown email, so nobody can check who has an account.
        <AuthMessage
          title="Check your inbox"
          description={`If an account with ${email} exists, you will receive a reset link shortly.`}
        />
      ) : (
        <AuthForm
          submitLabel="Send reset link"
          submitting={loading}
          onSubmit={() => send(() => setSent(true))}
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </AuthForm>
      )}
    </AuthLayout>
  );
}

/** Opens from the letter. */
export function NewPasswordPage() {
  const { loading, send } = useDemoRequest();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saved, setSaved] = useState(false);
  const differs = repeat.length > 0 && password !== repeat;

  return (
    <AuthLayout brand={brand} promo={promo} title="New password">
      {saved ? (
        <AuthMessage
          title="Password changed"
          action={<Button href="/demo/auth/sign-in">Sign in</Button>}
        />
      ) : (
        <AuthForm
          submitLabel="Save password"
          submitting={loading}
          submitDisabled={differs}
          onSubmit={() => send(() => setSaved(true))}
        >
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            hint="At least 8 characters"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Input
            label="Repeat password"
            type="password"
            autoComplete="new-password"
            required
            error={differs ? "Passwords do not match" : undefined}
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
          />
        </AuthForm>
      )}
    </AuthLayout>
  );
}
