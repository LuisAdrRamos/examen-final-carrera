// src/helpers/crearJWT.js
import jwt from "jsonwebtoken";

const crearJWT = (id, rol) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET no está definido en variables de entorno");
  }
  const expiresIn = process.env.JWT_EXPIRES || "12h";

  // Mantengo payload { id, rol } para no romper tu código
  const payload = { id, ...(rol ? { rol } : {}) };

  // Puedes descomentar issuer/audience si quieres validarlo también en verificarJWT
  const options = {
    expiresIn,
    // issuer: "clinicapp",
    // audience: "clinic-frontend",
  };

  return jwt.sign(payload, secret, options);
};

export default crearJWT;