import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, startOfPakistanDay } from "../src/shared/lib/pk-date";
import { DEMO_ORDERS, DEMO_USER } from "../tests/fixtures/demo-orders";

function assertSafeEnvironment() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to run prisma/seed.ts when NODE_ENV=production.");
    process.exit(1);
  }

  const dbUrl = (process.env.DATABASE_URL ?? "").toLowerCase();
  if (!dbUrl) {
    console.error("DATABASE_URL is not set. Aborting seed.");
    process.exit(1);
  }

  if (dbUrl.includes("prod")) {
    console.error(
      "Refusing to run prisma/seed.ts because DATABASE_URL contains 'prod'."
    );
    process.exit(1);
  }
}

async function main() {
  assertSafeEnvironment();

  const prisma = new PrismaClient();

  try {
    // Idempotent reset: deleting the demo user cascades to customers, orders, settlements, and AI logs.
    await prisma.user.deleteMany({
      where: { email: DEMO_USER.email },
    });

    const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);

    const user = await prisma.user.create({
      data: {
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        passwordHash,
      },
    });

    const todayStart = startOfPakistanDay();
    const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

    for (let i = 0; i < DEMO_ORDERS.length; i++) {
      const item = DEMO_ORDERS[i];
      const match = item.trackingNumber.match(/^TCS-10(\d{2})$/);
      const k = match ? Number.parseInt(match[1], 10) : i + 1;
      const createdAt = new Date(
        addDays(todayStart, -k).getTime() + TWELVE_HOURS_MS
      );

      const customer = await prisma.customer.create({
        data: {
          userId: user.id,
          name: item.customerName,
          phone: item.phone,
          createdAt,
        },
      });

      await prisma.order.create({
        data: {
          userId: user.id,
          customerId: customer.id,
          product: item.product,
          quantity: item.quantity,
          totalAmount: item.totalAmount,
          address: item.address,
          courierName: item.courierName,
          trackingNumber: item.trackingNumber,
          status: item.status,
          createdAt,
        },
      });
    }

    console.log(
      `Seeded demo user (${DEMO_USER.email}) with ${DEMO_ORDERS.length} customers and ${DEMO_ORDERS.length} orders.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
