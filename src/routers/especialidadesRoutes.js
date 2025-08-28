import { Router } from "express";
import verificarJWT from "../middlewares/verificarJWT.js";
import {
  crearEspecialidad, obtenerEspecialidad, detalleEspecialidad,
  actualizarEspecialidad, eliminarEspecialidad
} from "../controllers/especialidadController.js";

const router = Router();
router.post("/", verificarJWT, crearEspecialidad);
router.get("/", verificarJWT, obtenerEspecialidad);
router.get("/:id", verificarJWT, detalleEspecialidad);
router.put("/:id", verificarJWT, actualizarEspecialidad);
router.delete("/:id", verificarJWT, eliminarEspecialidad);

export default router;
