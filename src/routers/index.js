import { Router } from "express";
import usuariosRouter from "./usuariosRoutes.js";
import pacientesRouter from "./pacientesRoutes.js";
import especialidadesRouter from "./especialidadesRoutes.js";
import citasRouter from "./citasRoutes.js";

const router = Router();

router.use("/usuarios", usuariosRouter);
router.use("/pacientes", pacientesRouter);
router.use("/especialidades", especialidadesRouter);
router.use("/citas", citasRouter);

export default router;
