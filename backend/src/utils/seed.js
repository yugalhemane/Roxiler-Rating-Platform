import prisma from "./prisma.js";
import bcrypt from "bcrypt";

async function main() {
  console.log("Seeding database...");

  // clear existing data
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("Password@123", 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: "System Administrator",
      email: "admin@test.com",
      password,
      address: "Admin HQ, 123 Tech Park",
      role: "ADMIN",
    },
  });
  console.log("Created Admin: admin@test.com / Password@123");

  // 2. Create Store Owners
  const owner1 = await prisma.user.create({
    data: {
      name: "John Owner (Store 1)",
      email: "owner1@test.com",
      password,
      address: "123 Market St",
      role: "STORE_OWNER",
    },
  });
  
  const owner2 = await prisma.user.create({
    data: {
      name: "Sarah Owner (Store 2)",
      email: "owner2@test.com",
      password,
      address: "456 Commerce Blvd",
      role: "STORE_OWNER",
    },
  });
  console.log("Created Owners: owner1@test.com, owner2@test.com");

  // 3. Create Stores
  const store1 = await prisma.store.create({
    data: {
        name: "Tech Gadgets Hub",
        email: "contact@techgadgets.com",
        address: "123 Market St, Tech City",
        ownerId: owner1.id
    }
  });

  const store2 = await prisma.store.create({
    data: {
        name: "Fresh Foods Market",
        email: "info@freshfoods.com",
        address: "456 Commerce Blvd, Green Town",
        ownerId: owner2.id
    }
  });
  
  const store3 = await prisma.store.create({
    data: {
        name: "Urban Clothing Co.",
        email: "support@urbanclothing.com",
        address: "789 Fashion Ave, Style City",
        ownerId: owner1.id // Owner 1 has two stores
    }
  });
  console.log("Created 3 Stores");

  // 4. Create Normal Users & Ratings
  const users = [];
  for (let i = 1; i <= 5; i++) {
    const user = await prisma.user.create({
        data: {
            name: `Test User ${i}`,
            email: `user${i}@test.com`,
            password,
            address: `User Address ${i}`,
            role: "USER"
        }
    });
    users.push(user);
    
    // Each user rates random stores
    await prisma.rating.create({
        data: { userId: user.id, storeId: store1.id, rating: Math.floor(Math.random() * 5) + 1 }
    });
    if (i % 2 === 0) {
        await prisma.rating.create({
            data: { userId: user.id, storeId: store2.id, rating: Math.floor(Math.random() * 5) + 1 }
        });
    }
  }
  console.log("Created 5 Users and Random Ratings");

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
