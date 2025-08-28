// src/middlewares/verificarJWT.js
import jwt from "jsonwebtoken";

const verificarJWT = (req, res, next) => {
    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error("JWT_SECRET no está definido en variables de entorno");
        }

        const auth = req.get("authorization") || req.header("Authorization") || "";
        const match = auth.match(/^Bearer\s+(.+)$/i);
        const token = match?.[1];

        if (!token) {
            return res.status(401).json({ msg: "No hay token, permiso no válido" });
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
            // issuer: "clinicapp",
            // audience: "clinic-frontend",
            // clockTolerance: 5, // opcional para leves desfases de reloj
        });

        // decoded = { id, rol, iat, exp, ... }
        req.usuario = decoded;        // compatibilidad con tu código
        req.userId = decoded.id;      // sugar para uso en controladores
        req.userRole = decoded.rol;   // sugar para chequeos de rol
        req.token = token;            // útil para logs/debug

        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ msg: "El token ha expirado" });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ msg: "Token no es válido" });
        }
        console.error("verificarJWT error:", error);
        return res.status(500).json({ msg: "Error en la verificación del token" });
    }
};

export default verificarJWT;
