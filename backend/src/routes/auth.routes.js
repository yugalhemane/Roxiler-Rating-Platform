import express from "express";
import { login, register, changePassword } from "../controllers/auth.controller.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/change-password", auth(["ADMIN", "USER", "STORE_OWNER"]), changePassword);

export default router;
