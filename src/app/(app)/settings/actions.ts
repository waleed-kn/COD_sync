"use server";

import { revalidatePath } from "next/cache";
import {
  changePasswordSchema,
  changeUserPassword,
  requireUser,
  updateProfileSchema,
  updateUserProfile,
} from "@/modules/auth";
import { handleActionError } from "@/shared/lib/action-error";
import { fail, ok, type Result } from "@/shared/lib/result";
import { zodFieldErrors } from "@/shared/lib/zod";

export async function updateProfileAction(
  input: unknown
): Promise<Result<{ name: string }>> {
  const user = await requireUser();

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return fail(
      "Please fix the highlighted fields.",
      zodFieldErrors(parsed.error)
    );
  }

  try {
    const updated = await updateUserProfile(user.id, parsed.data);
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return ok({ name: updated.name });
  } catch (error) {
    return handleActionError("settings/actions", "updateProfileAction", error);
  }
}

export async function changePasswordAction(
  input: unknown
): Promise<Result<{ updated: true }>> {
  const user = await requireUser();

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return fail(
      "Please fix the highlighted fields.",
      zodFieldErrors(parsed.error)
    );
  }

  try {
    await changeUserPassword(user.id, parsed.data);
    return ok({ updated: true });
  } catch (error) {
    return handleActionError("settings/actions", "changePasswordAction", error);
  }
}
