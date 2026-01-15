import express from "express";
import { getStores } from "../controllers/store.controller.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", auth(["USER"]), getStores);

export default router;
