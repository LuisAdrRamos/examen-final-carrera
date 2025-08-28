import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import apiRouter from "./routers/index.js"; // Router índice que monta /auth, /pacientes, /especialidades, /citas

dotenv.config();

const app = express();

// Config
app.set("port", process.env.PORT || 3000);

// CORS (varias origins separadas por coma en CORS_ORIGIN)
const allowed = (process.env.CORS_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
const corsOptions = {
  origin: (origin, cb) => {
    if (!origin || allowed.length === 0 || allowed.includes(origin)) return cb(null, true);
    return cb(new Error("CORS: origen no permitido"), false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsOptions));

// Middlewares
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Healthcheck
app.get("/", (_req, res) => res.json({ ok: true, service: "clinic-api" }));

// Rutas API (todas bajo /api)
app.use("/api", apiRouter);

// 404
app.use((_req, res) => res.status(404).json({ msg: "Recurso no encontrado" }));

export default app;