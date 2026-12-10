import { describe, expect, it } from "vitest";
import {
  checkRuleR1,
  checkRuleR2,
  checkRuleR3,
  checkRuleR4,
  checkRuleR5,
  checkRuleR6,
  checkRuleR7,
} from "../../scripts/check-architecture";

describe("check-architecture rules", () => {
  it("R1: forbids Prisma usage outside repositories and shared/db", () => {
    const passingRepo = checkRuleR1(
      "src/modules/orders/repository.ts",
      `import { prisma } from "@/shared/db/prisma";\nexport const list = () => prisma.order.findMany();`
    );
    expect(passingRepo).toHaveLength(0);

    const passingServiceType = checkRuleR1(
      "src/modules/orders/service.ts",
      `import type { Prisma } from "@prisma/client";\nexport type E = Prisma.PrismaClientKnownRequestError;`
    );
    expect(passingServiceType).toHaveLength(0);

    const failingService = checkRuleR1(
      "src/modules/orders/service.ts",
      `export const x = () => prisma.order.findMany();`
    );
    expect(failingService).toHaveLength(1);
    expect(failingService[0].rule).toBe("R1");
  });

  it("R2: forbids deep imports across modules except auth/edge in proxy.ts", () => {
    const passingProxy = checkRuleR2(
      "src/proxy.ts",
      `import { authConfig } from "@/modules/auth/edge";`
    );
    expect(passingProxy).toHaveLength(0);

    const passingSameModule = checkRuleR2(
      "src/modules/orders/service.ts",
      `import { listOrders } from "@/modules/orders/repository";`
    );
    expect(passingSameModule).toHaveLength(0);

    const failingAlias = checkRuleR2(
      "src/modules/dashboard/service.ts",
      `import { listOrders } from "@/modules/orders/service";`
    );
    expect(failingAlias).toHaveLength(1);
    expect(failingAlias[0].rule).toBe("R2");

    const failingRelative = checkRuleR2(
      "src/modules/dashboard/service.ts",
      `import { listOrders } from "../orders/service";`
    );
    expect(failingRelative).toHaveLength(1);
    expect(failingRelative[0].rule).toBe("R2");
  });

  it("R3: forbids blue/indigo/violet/purple/sky/cyan classes and hex colors", () => {
    const passing = checkRuleR3(
      "src/shared/components/ui/Button.tsx",
      `export const cls = "bg-primary text-white border-[#E7E2D8]";`
    );
    expect(passing).toHaveLength(0);

    const failingClass = checkRuleR3(
      "src/shared/components/ui/Button.tsx",
      `export const cls = "bg-blue-600 text-white";`
    );
    expect(failingClass).toHaveLength(1);
    expect(failingClass[0].rule).toBe("R3");

    const failingHex = checkRuleR3(
      "src/shared/components/ui/Button.tsx",
      `export const color = "#3B82F6";`
    );
    expect(failingHex).toHaveLength(1);
    expect(failingHex[0].rule).toBe("R3");
  });

  it("R4: forbids NEXT_PUBLIC_ variables", () => {
    const passing = checkRuleR4(".env.example", `DATABASE_URL=""\nAUTH_SECRET=""`);
    expect(passing).toHaveLength(0);

    const failing = checkRuleR4(
      ".env.example",
      `NEXT_PUBLIC_API_URL="https://example.com"`
    );
    expect(failing).toHaveLength(1);
    expect(failing[0].rule).toBe("R4");
  });

  it("R5: requires userId first parameter and body usage in non-auth repositories", () => {
    const passing = checkRuleR5(
      "src/modules/orders/repository.ts",
      `export async function findOrder(userId: string, id: string) {\n  return prisma.order.findFirst({ where: { id, userId } });\n}`
    );
    expect(passing).toHaveLength(0);

    const passingAuth = checkRuleR5(
      "src/modules/auth/repository.ts",
      `export async function findUserByEmail(email: string) {\n  return prisma.user.findUnique({ where: { email } });\n}`
    );
    expect(passingAuth).toHaveLength(0);

    const failingFirstParam = checkRuleR5(
      "src/modules/orders/repository.ts",
      `export async function findOrder(id: string) {\n  return prisma.order.findUnique({ where: { id } });\n}`
    );
    expect(failingFirstParam).toHaveLength(1);
    expect(failingFirstParam[0].rule).toBe("R5");

    const failingBody = checkRuleR5(
      "src/modules/orders/repository.ts",
      `export async function findOrder(userId: string, id: string) {\n  return prisma.order.findUnique({ where: { id } });\n}`
    );
    expect(failingBody).toHaveLength(1);
    expect(failingBody[0].rule).toBe("R5");
  });

  it("R6: forbids use client files from importing server-only or module indexes", () => {
    const passing = checkRuleR6(
      "src/modules/orders/components/OrdersView.tsx",
      `"use client";\nimport { Button } from "@/shared/components/ui";`
    );
    expect(passing).toHaveLength(0);

    const failingIndex = checkRuleR6(
      "src/modules/orders/components/OrdersView.tsx",
      `"use client";\nimport { createOrder } from "@/modules/orders";`
    );
    expect(failingIndex).toHaveLength(1);
    expect(failingIndex[0].rule).toBe("R6");

    const failingServerOnly = checkRuleR6(
      "src/modules/orders/components/OrdersView.tsx",
      `"use client";\nimport "server-only";`
    );
    expect(failingServerOnly).toHaveLength(1);
    expect(failingServerOnly[0].rule).toBe("R6");
  });

  it("R7: forbids src/app files from importing repository.ts", () => {
    const passing = checkRuleR7(
      "src/app/(app)/orders/page.tsx",
      `import { listOrders } from "@/modules/orders";`
    );
    expect(passing).toHaveLength(0);

    const failing = checkRuleR7(
      "src/app/(app)/orders/page.tsx",
      `import { listOrders } from "@/modules/orders/repository";`
    );
    expect(failing).toHaveLength(1);
    expect(failing[0].rule).toBe("R7");
  });
});
