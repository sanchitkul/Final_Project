import { PrismaClient, Priority, Status } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = "demo@tempus.app";
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const user = await db.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Demo", passwordHash },
  });

  await db.task.deleteMany({ where: { userId: user.id } });
  await db.task.createMany({
    data: [
      {
        userId: user.id,
        title: "Ship the 2026 rewrite",
        description: "Finish the Next.js + Postgres + Claude migration.",
        priority: Priority.HIGH,
        status: Status.IN_PROGRESS,
        tags: ["work"],
      },
      {
        userId: user.id,
        title: "Email Sarah about the design review",
        priority: Priority.MEDIUM,
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
        tags: ["work", "email"],
      },
      { userId: user.id, title: "Buy groceries", priority: Priority.LOW, tags: ["personal"] },
    ],
  });

  console.log(`Seeded demo user ${email} / demo1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
