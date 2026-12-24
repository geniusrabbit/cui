import { AuthLayout, AuthMessage, ConnectAppForm } from "@geniusrabbit/cui";
import { useState } from "react";
import { brand, SignInForm } from "./auth-pages";

// The authorization server gives these details by the signed request from the URL.
const request = {
  name: "Claude",
  redirectUri: "https://claude.ai/api/mcp/auth_callback",
  permissions: ["See sources and statistics", "Create and change sources", "Stay connected until you revoke access"],
};

const accounts = [
  { id: "1", name: "Traffic Desk", description: "Owner" },
  { id: "2", name: "Northwind Media", description: "Manager" },
  { id: "3", name: "Bluebird Apps", description: "Read only: cannot connect applications", disabled: true },
];

export function ConnectPage({ signedIn: initial = false }: { signedIn?: boolean }) {
  const [signedIn, setSignedIn] = useState(initial);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [result, setResult] = useState<"allowed" | "denied" | null>(null);

  // The real page leaves for the application here: the server answers with the address.
  if (result) {
    return (
      <AuthLayout brand={brand} title={`Connect ${request.name}`}>
        <AuthMessage
          variant={result === "allowed" ? "success" : "error"}
          title={result === "allowed" ? `${request.name} is connected` : "Access denied"}
          description="You can close this tab."
        />
      </AuthLayout>
    );
  }

  if (!signedIn) {
    return (
      <AuthLayout
        brand={brand}
        title={`Connect ${request.name}`}
        description="Sign in first. Then you will choose an account to connect."
      >
        <SignInForm onSignedIn={() => setSignedIn(true)} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      brand={brand}
      title={`Connect ${request.name}`}
      description="The application asks for access to one of your accounts."
    >
      <ConnectAppForm
        app={{ name: request.name }}
        redirectUri={request.redirectUri}
        permissions={request.permissions}
        user={{ name: "alex@example.com" }}
        onUserChange={() => setSignedIn(false)}
        accounts={accounts}
        accountId={accountId}
        onAccountChange={setAccountId}
        onAllow={() => setResult("allowed")}
        onDeny={() => setResult("denied")}
      />
    </AuthLayout>
  );
}

/** The request is signed and short-lived, so an old tab has nothing to confirm. */
export function ConnectExpiredPage() {
  return (
    <AuthLayout brand={brand} title="Connect an application">
      <AuthMessage
        variant="warning"
        title="The request has expired"
        description="Start the connection again in the application."
      />
    </AuthLayout>
  );
}
