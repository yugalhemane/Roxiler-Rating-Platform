import prisma from "../utils/prisma.js";
import bcrypt from "bcrypt";
import { registerSchema, storeSchema } from "../utils/zod.schemas.js";

/* Add User (ADMIN / USER / STORE_OWNER) */
export const addUser = async (req, res) => {
  try {
    const validated = registerSchema.parse(req.body);

    const hashed = await bcrypt.hash(validated.password, 10);

    const user = await prisma.user.create({
      data: {
        ...validated,
        password: hashed,
      },
    });

    const { password: _, ...rest } = user;
    res.json(rest);
  } catch (error) {
    if (error.errors) return res.status(400).json(error.errors);
    res.status(500).json({ message: error.message });
  }


};

/* Add Store */
export const addStore = async (req, res) => {
  try {
    const validated = storeSchema.parse(req.body);

    const store = await prisma.store.create({
      data: validated,
    });

    res.json(store);
  } catch (error) {
    if (error.errors) return res.status(400).json(error.errors);
    res.status(500).json({ message: error.message });
  }

};

/* Dashboard Stats */
export const dashboard = async (_, res) => {
  const [users, stores, ratings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  res.json({
    totalUsers: users,
    totalStores: stores,
    totalRatings: ratings,
  });
};

/* List Users with Filters */
export const listUsers = async (req, res) => {
  const { name, email, address, role } = req.query;

  const users = await prisma.user.findMany({
    where: {
      name: name ? { contains: name } : undefined,
      email: email ? { contains: email } : undefined,
      address: address ? { contains: address } : undefined,
      role: role || undefined,
    },
    include: {
      stores: {
        include: {
          ratings: true,
        },
      },
    },
  });

  // Transform to include average rating for store owners
  const result = users.map((u) => {
    let rating = null;
    if (u.role === "STORE_OWNER" && u.stores.length > 0) {
      let totalRating = 0;
      let count = 0;
      u.stores.forEach((s) => {
        if (s.ratings.length > 0) {
          totalRating += s.ratings.reduce((a, r) => a + r.rating, 0);
          count += s.ratings.length;
        }
      });
      rating = count > 0 ? (totalRating / count).toFixed(1) : "0.0";
    }

    return {
      id: u.id,
      name: u.name,
      email: u.email,
      address: u.address,
      role: u.role,
      rating, // Will be null for non-owners or owners with no ratings
    };
  });

  res.json(result);
};

/* List Stores with Rating */
export const listStores = async (req, res) => {
  const { name, email, address } = req.query;

  const stores = await prisma.store.findMany({
    where: {
      name: name ? { contains: name } : undefined,
      email: email ? { contains: email } : undefined,
      address: address ? { contains: address } : undefined,
    },
    include: {
      ratings: true,
    },
  });

  const result = stores.map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    address: s.address,
    rating:
      s.ratings.length === 0
        ? 0
        : (
            s.ratings.reduce((a, r) => a + r.rating, 0) /
            s.ratings.length
          ).toFixed(1),
  }));

  res.json(result);
};
