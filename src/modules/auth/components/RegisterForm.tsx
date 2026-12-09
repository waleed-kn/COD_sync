"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button, Card, Input } from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";

export type AuthFormState = Result<null> | null;

export interface RegisterFormProps {
  action: (prevState: AuthFormState, formData: FormData) => Promise<AuthFormState>;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} className="mt-2 w-full">
      {pending ? "Creating account..." : "Create free account"}
    </Button>
  );
}

export function RegisterForm({ action }: RegisterFormProps) {
  const [state, formAction] = React.useActionState(action, null);
  const [showPassword, setShowPassword] = React.useState(false);

  const errorMessage = state && !state.ok ? state.error : undefined;
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const showBanner = Boolean(errorMessage && !fieldErrors);

  return (
    <Card className="p-6 sm:p-7">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Start tracking COD orders and verifying courier payouts for free.
        </p>
      </div>

      {showBanner && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-control border border-danger/30 bg-danger-soft/65 p-3 text-xs font-medium text-danger"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      <form action={formAction} noValidate className="space-y-4">
        <Input
          name="name"
          label="Full Name"
          required
          autoComplete="name"
          placeholder="Muhammad Waleed"
          error={fieldErrors?.name?.[0]}
        />

        <Input
          name="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@store.pk"
          error={fieldErrors?.email?.[0]}
        />

        <div className="relative">
          <Input
            name="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            placeholder="Enter a strong password"
            hint="At least 8 characters"
            error={fieldErrors?.password?.[0]}
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0.5 top-[25px] inline-flex h-11 w-11 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text cursor-pointer sm:right-1.5 sm:top-[26px] sm:h-9 sm:w-9"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Eye className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>

        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          Log in
        </Link>
      </p>
    </Card>
  );
}
