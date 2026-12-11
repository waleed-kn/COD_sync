import { prisma } from "@/shared/db/prisma";

export interface CreateAiExtractionData {
  provider: string;
  success: boolean;
  latencyMs: number;
}

export async function countExtractionsSince(
  userId: string,
  since: Date
): Promise<number> {
  return prisma.aiExtraction.count({
    where: {
      userId,
      createdAt: { gte: since },
    },
  });
}

export async function recordExtraction(
  userId: string,
  data: CreateAiExtractionData
): Promise<void> {
  await prisma.aiExtraction.create({
    data: {
      userId,
      provider: data.provider,
      success: data.success,
      latencyMs: Math.max(0, Math.round(data.latencyMs)),
    },
  });
}
