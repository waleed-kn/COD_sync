"use server";

import { AuthError } from "next-auth";
import {
  loginSchema,
  registerSchema,
  registerUser,
  signIn,
  signOut,
} from "@/modules/auth";
import { ConflictError } from "@/shared/lib/errors";
import { fail, type Result } from "@/shared/lib/result";
import { zodFieldErrors } from "@/shared/lib/zod";

export type FormState = Result<null> | null;

export async function registerAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(
      "Please fix the highlighted fields.",
      zodFieldErrors(parsed.error)
    );
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof ConflictError) {
      return fail(error.message, { email: [error.message] });
    }
    console.error("[auth/actions]", {
      action: "registerAction",
      errorName: error instanceof Error ? error.name : "UnknownError",
      code:
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : undefined,
    });
    return fail("Could not create your account. Please try again.");
  }

  // Must remain outside try/catch because signIn throws a Next.js redirect
  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/dashboard",
  });

  return null;
}

export async function loginAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return fail("Invalid email or password.", zodFieldErrors(parsed.error));
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return fail("Invalid email or password.");
    }
    throw error;
  }

  return null;
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
