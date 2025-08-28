import { Router } from "express";
import verificarJWT from "../middlewares/verificarJWT.js";
import {
  crearPaciente, verPacientes, detallePacientes,
  actualizarPacientes, eliminarPacientes
} from "../controllers/pacientesController.js";

const router = Router();
router.post("/", verificarJWT, crearPaciente);
router.get("/", verificarJWT, verPacientes);
router.get("/:id", verificarJWT, detallePacientes);
router.put("/:id", verificarJWT, actualizarPacientes);
router.delete("/:id", verificarJWT, eliminarPacientes);

export default router;
