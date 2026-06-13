import { PrismaClient, PetitionStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const demoUsers = [
  ["Student", "student@schoolgov.local", Role.STUDENT],
  ["Council Member", "council@schoolgov.local", Role.COUNCIL],
  ["Teacher", "teacher@schoolgov.local", Role.TEACHER],
  ["Principal", "principal@schoolgov.local", Role.PRINCIPAL],
  ["Administration Office", "admin@schoolgov.local", Role.ADMIN]
] as const;

async function main() {
  const password = await bcrypt.hash("password123", 12);

  for (const [name, email, role] of demoUsers) {
    await prisma.user.upsert({
      where: { email },
      update: { name, role, password },
      create: { name, email, role, password }
    });
  }

  const student = await prisma.user.findUniqueOrThrow({
    where: { email: "student@schoolgov.local" }
  });
  const council = await prisma.user.findUniqueOrThrow({
    where: { email: "council@schoolgov.local" }
  });

  const petition = await prisma.petition.upsert({
    where: { id: "demo-petition-cafeteria" },
    update: {},
    create: {
      id: "demo-petition-cafeteria",
      title: "Add healthier cafeteria options",
      description:
        "Students request a rotating salad bar, allergy labels, and vegetarian meals twice a week.",
      category: "Welfare",
      authorId: student.id,
      supportCount: 12,
      status: PetitionStatus.PROPOSED
    }
  });

  await prisma.proposal.upsert({
    where: { petitionId: petition.id },
    update: {},
    create: {
      petitionId: petition.id,
      summary: "Official proposal for healthier cafeteria options."
    }
  });

  await prisma.statusHistory.create({
    data: {
      petitionId: petition.id,
      actorId: council.id,
      fromStatus: PetitionStatus.SUPPORTING,
      toStatus: PetitionStatus.PROPOSED,
      note: "Converted after reaching the support threshold."
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
