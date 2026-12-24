"use client";

import type { FormEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "../ui/button";
import { Callout } from "../ui/callout";
import { authLinkClassName } from "./auth-layout";

export type AuthFormProps = {
  /** Fields. Set `autoComplete` on each, password managers rely on it. */
  children: ReactNode;
  /** The browser submit is already prevented. Runs only when `required` and `type` checks pass. */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  submitting?: boolean;
  /** Blocks the button, e.g. until a captcha is solved. */
  submitDisabled?: boolean;
  /** Error of the whole request, e.g. a wrong password. Field errors go to the fields. */
  error?: ReactNode;
  /** Why the user is here, e.g. an expired session. Hidden while there is an error. */
  notice?: ReactNode;
  /** Small link above the button, e.g. "Forgot password?". */
  extra?: ReactNode;
};

/** Short form for `AuthLayout`: one column and one full-width button. */
export function AuthForm({
  children,
  onSubmit,
  submitLabel,
  submitting = false,
  submitDisabled = false,
  error,
  notice,
  extra,
}: AuthFormProps) {
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (submitting || submitDisabled) return;
        onSubmit(event);
      }}
    >
      {error ? (
        <Callout variant="error">{error}</Callout>
      ) : notice ? (
        <Callout variant="warning">{notice}</Callout>
      ) : null}
      {children}
      {extra ? <div className={cn("text-right text-xs", authLinkClassName)}>{extra}</div> : null}
      <Button
        type="submit"
        size="lg"
        loading={submitting}
        disabled={submitDisabled}
        className="w-full"
      >
        {submitLabel}
      </Button>
    </form>
  );
}
