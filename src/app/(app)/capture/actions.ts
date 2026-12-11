"use server";

import { revalidatePath } from "next/cache";
import {
  extractChatInputSchema,
  extractOrderFromChat,
  type ExtractOrderResult,
} from "@/modules/ai-capture";
import { requireUser } from "@/modules/auth";
import { handleActionError } from "@/shared/lib/action-error";
import { fail, ok, type Result } from "@/shared/lib/result";
import { zodFieldErrors } from "@/shared/lib/zod";

export async function extractOrderAction(
  chatText: unknown
): Promise<Result<ExtractOrderResult>> {
  const user = await requireUser();

  const parsed = extractChatInputSchema.safeParse({ chatText });
  if (!parsed.success) {
    return fail(
      parsed.error.issues[0]?.message ?? "Please paste a valid chat message.",
      zodFieldErrors(parsed.error)
    );
  }

  try {
    const result = await extractOrderFromChat(user.id, parsed.data.chatText);
    revalidatePath("/capture");
    return ok(result);
  } catch (error) {
    return handleActionError(
      "capture",
      "extractOrderAction",
      error,
      "Could not read this chat. You can try again or fill the form manually."
    );
  }
}
