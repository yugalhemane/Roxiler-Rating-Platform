import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../utils/prisma.js";
import { registerSchema, loginSchema } from "../utils/zod.schemas.js";

export const register = async (req, res) => {
  try {
    const validated = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: validated.email },
    });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(validated.password, 10);

    const user = await prisma.user.create({
      data: {
        ...validated,
        password: hashed,
        role: validated.role || "USER", // Default role
      },
    });

    // Don't return password
    const { password, ...rest } = user;
    res.status(201).json(rest);
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        console.log("Login failed: User not found for email:", email);
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        console.log("Login failed: Password mismatch for user:", email);
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "1d" }
    );


    const { password: _, ...userData } = user;
    res.json({ token, user: userData });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ errors: error.errors });
    }
  }
};

export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = changePasswordSchema.parse(req.body);
    const userId = req.user.id; // From auth middleware

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) return res.status(400).json({ message: "Incorrect old password" });

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    if (error.errors) return res.status(400).json({ errors: error.errors });
    res.status(500).json({ message: "Server error" });
  }
};

