import express from "express";
import { storeRatings } from "../controllers/owner.controller.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.get("/ratings", auth(["STORE_OWNER"]), storeRatings);

export default router;
