import express from "express";
import { rateStore } from "../controllers/rating.controller.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.post("/", auth(["USER"]), rateStore);

export default router;
