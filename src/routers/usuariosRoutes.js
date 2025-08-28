// src/routers/auth.routes.js
import { Router } from "express";
import { login, registro } from "../controllers/usuarioController.js"; // ojo con el nombre/case

const router = Router();

// /api/auth/...
router.post("/login", login);
router.post("/registro", registro);

export default router;
