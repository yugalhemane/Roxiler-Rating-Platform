import { z } from "zod";

// Name: Min 20 characters, Max 60 characters.
// Password: 8-16 characters, 1 uppercase, 1 special char.
// Address: Max 400 characters.

const passwordRegex = /^(?=.*[A-Z])(?=.*[\W_]).{8,16}$/;

export const registerSchema = z.object({
  name: z
    .string()
    .min(20, "Name must be at least 20 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z.string().email("Invalid email format"),
  password: z
    .string()
    .regex(
      passwordRegex,
      "Password must be 8-16 chars, contain 1 uppercase and 1 special char"
    ),
  address: z.string().max(400, "Address must be at most 400 characters"),
  role: z.enum(["USER", "ADMIN", "STORE_OWNER"]).optional(), // Default to USER if not provided, but Admin can provide it
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const storeSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  email: z.string().email("Invalid store email"),
  address: z.string().max(400, "Address max 400 chars"),
  ownerId: z.number().optional(), // Admin assigns owner
});

export const ratingSchema = z.object({
  storeId: z.number(),
  rating: z.number().min(1).max(5),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string(),
  newPassword: z
    .string()
    .regex(
      passwordRegex,
      "Password must be 8-16 chars, contain 1 uppercase and 1 special char"
    ),
});
