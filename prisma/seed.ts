import "dotenv/config";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const SEED_PASSWORD = "Password123!";

async function ensureUser(email: string, name: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  // Goes through Better Auth's own sign-up so the password is hashed with
  // whatever algorithm Better Auth expects at sign-in time, rather than
  // us reimplementing password hashing here.
  const { user } = await auth.api.signUpEmail({
    body: { email, password: SEED_PASSWORD, name },
  });
  return prisma.user.findUniqueOrThrow({ where: { id: user.id } });
}

async function main() {
  // Reset in dependency order so this script is safe to re-run.
  await prisma.child.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();
  await prisma.center.deleteMany();

  const centerA = await prisma.center.create({ data: { name: "Sunrise Center" } });
  const centerB = await prisma.center.create({ data: { name: "Addis Street Center" } });

  const managerA = await ensureUser("manager.sunrise@brilliantstars.test", "Alice Manager");
  await prisma.user.update({
    where: { id: managerA.id },
    data: { role: "center_manager", centerId: centerA.id },
  });

  const managerB = await ensureUser("manager.addis@brilliantstars.test", "Bob Manager");
  await prisma.user.update({
    where: { id: managerB.id },
    data: { role: "center_manager", centerId: centerB.id },
  });

  const parentMuluken = await ensureUser("parent.muluken@brilliantstars.test", "Tigist Demas");
  const parentAbebe = await ensureUser("parent.abebe@brilliantstars.test", "Selamawit Kebede");
  const parentRoza = await ensureUser("parent.roza@brilliantstars.test", "Yohannes Assefa");
  const parentHelen = await ensureUser("parent.helen@brilliantstars.test", "Dawit Gedi");

  await prisma.child.create({
    data: {
      name: "Muluken Demas",
      dateOfBirth: new Date("2020-03-14"),
      healthNote: "Peanut allergy - carries an EpiPen at all times.",
      centerId: centerA.id,
      parentId: parentMuluken.id,
    },
  });

  await prisma.child.create({
    data: {
      name: "Abebe Kebede",
      dateOfBirth: new Date("2019-11-02"),
      healthNote: "Mild asthma - inhaler kept in classroom bag. No known allergies.",
      centerId: centerA.id,
      parentId: parentAbebe.id,
    },
  });

  await prisma.child.create({
    data: {
      name: "Roza Assefa",
      dateOfBirth: new Date("2021-06-20"),
      healthNote: "Lactose intolerant - dairy-free snacks only.",
      centerId: centerB.id,
      parentId: parentRoza.id,
    },
  });

  await prisma.child.create({
    data: {
      name: "Helen Gedi",
      dateOfBirth: new Date("2020-09-08"),
      healthNote: "Bee sting allergy - EpiPen kept in the front office.",
      centerId: centerB.id,
      parentId: parentHelen.id,
    },
  });

  console.log("Seed complete. All accounts use the password: " + SEED_PASSWORD);
  console.log("  Center A manager      -> manager.sunrise@brilliantstars.test");
  console.log("  Center B manager      -> manager.addis@brilliantstars.test");
  console.log("  Parent of Muluken D.  -> parent.muluken@brilliantstars.test  (Center A)");
  console.log("  Parent of Abebe K.    -> parent.abebe@brilliantstars.test    (Center A)");
  console.log("  Parent of Roza A.     -> parent.roza@brilliantstars.test     (Center B)");
  console.log("  Parent of Helen G.    -> parent.helen@brilliantstars.test    (Center B)");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());


// import "dotenv/config";
// import { auth } from "@/lib/auth";
// import { prisma } from "@/lib/db";

// const SEED_PASSWORD = "Password123!";

// async function ensureUser(email: string, name: string) {
//   const existing = await prisma.user.findUnique({ where: { email } });
//   if (existing) return existing;

//   // Goes through Better Auth's own sign-up so the password is hashed with
//   // whatever algorithm Better Auth expects at sign-in time, rather than
//   // us reimplementing password hashing here.
//   const { user } = await auth.api.signUpEmail({
//     body: { email, password: SEED_PASSWORD, name },
//   });
//   return prisma.user.findUniqueOrThrow({ where: { id: user.id } });
// }

// async function main() {
//   // Reset in dependency order so this script is safe to re-run.
//   await prisma.child.deleteMany();
//   await prisma.session.deleteMany();
//   await prisma.account.deleteMany();
//   await prisma.verification.deleteMany();
//   await prisma.user.deleteMany();
//   await prisma.center.deleteMany();

//   const centerA = await prisma.center.create({ data: { name: "Sunrise Center" } });
//   const centerB = await prisma.center.create({ data: { name: "Maple Street Center" } });

//   const managerA = await ensureUser("manager.sunrise@brilliantstars.test", "Alice Manager");
//   await prisma.user.update({
//     where: { id: managerA.id },
//     data: { role: "center_manager", centerId: centerA.id },
//   });

//   const managerB = await ensureUser("manager.maple@brilliantstars.test", "Bob Manager");
//   await prisma.user.update({
//     where: { id: managerB.id },
//     data: { role: "center_manager", centerId: centerB.id },
//   });

//   const parentJones = await ensureUser("parent.jones@brilliantstars.test", "Jamie Jones");
//   const parentPatel = await ensureUser("parent.patel@brilliantstars.test", "Priya Patel");
//   const parentNguyen = await ensureUser("parent.nguyen@brilliantstars.test", "Trang Nguyen");
//   const parentOsei = await ensureUser("parent.osei@brilliantstars.test", "Kwame Osei");

//   await prisma.child.create({
//     data: {
//       name: "Emma Jones",
//       dateOfBirth: new Date("2020-03-14"),
//       healthNote: "Peanut allergy - carries an EpiPen at all times.",
//       centerId: centerA.id,
//       parentId: parentJones.id,
//     },
//   });

//   await prisma.child.create({
//     data: {
//       name: "Ravi Patel",
//       dateOfBirth: new Date("2019-11-02"),
//       healthNote: "Mild asthma - inhaler kept in classroom bag. No known allergies.",
//       centerId: centerA.id,
//       parentId: parentPatel.id,
//     },
//   });

//   await prisma.child.create({
//     data: {
//       name: "Mai Nguyen",
//       dateOfBirth: new Date("2021-06-20"),
//       healthNote: "Lactose intolerant - dairy-free snacks only.",
//       centerId: centerB.id,
//       parentId: parentNguyen.id,
//     },
//   });

//   await prisma.child.create({
//     data: {
//       name: "Ama Osei",
//       dateOfBirth: new Date("2020-09-08"),
//       healthNote: "Bee sting allergy - EpiPen kept in the front office.",
//       centerId: centerB.id,
//       parentId: parentOsei.id,
//     },
//   });

//   console.log("Seed complete. All accounts use the password: " + SEED_PASSWORD);
//   console.log("  Center A manager  -> manager.sunrise@brilliantstars.test");
//   console.log("  Center B manager  -> manager.maple@brilliantstars.test");
//   console.log("  Parent of Emma J. -> parent.jones@brilliantstars.test   (Center A)");
//   console.log("  Parent of Ravi P. -> parent.patel@brilliantstars.test   (Center A)");
//   console.log("  Parent of Mai N.  -> parent.nguyen@brilliantstars.test  (Center B)");
//   console.log("  Parent of Ama O.  -> parent.osei@brilliantstars.test    (Center B)");
// }

// main()
//   .catch((error: unknown) => {
//     console.error(error);
//     process.exitCode = 1;
//   })
//   .finally(() => prisma.$disconnect());
