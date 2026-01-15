import express from "express";
import {
  addUser,
  addStore,
  dashboard,
  listUsers,
  listStores,
} from "../controllers/admin.controller.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.post("/users", auth(["ADMIN"]), addUser);
router.post("/stores", auth(["ADMIN"]), addStore);
router.get("/dashboard", auth(["ADMIN"]), dashboard);
router.get("/users", auth(["ADMIN"]), listUsers);
router.get("/stores", auth(["ADMIN"]), listStores);

export default router;
