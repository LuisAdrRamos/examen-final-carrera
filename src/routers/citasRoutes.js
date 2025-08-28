import { Router } from "express";
import verificarJWT from "../middlewares/verificarJWT.js";
import {
  crearCita, verCitas, detalleCita, actualizarCita, eliminarCita
} from "../controllers/citasController.js";

const router = Router();
router.post("/", verificarJWT, crearCita);
router.get("/", verificarJWT, verCitas);
router.get("/:id", verificarJWT, detalleCita);
router.put("/:id", verificarJWT, actualizarCita);
router.delete("/:id", verificarJWT, eliminarCita);

export default router;
