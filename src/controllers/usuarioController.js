// src/controllers/usuarioController.js
import Usuario from "../models/usuarios.js";
import crearJWT from "../helpers/crearJWT.js";
import bcrypt from "bcryptjs";

// POST /api/auth/registro
export const registro = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    // Validaciones básicas
    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ msg: "Lo sentimos, debes llenar todos los campos" });
    }
    const soloLetras = /^[a-zA-ZÀ-ÿ\s]+$/;
    if (!soloLetras.test(nombre) || !soloLetras.test(apellido)) {
      return res.status(400).json({ msg: "El nombre y apellido solo pueden contener letras y espacios" });
    }

    // Email único
    const existe = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existe) {
      return res.status(400).json({ msg: "El email ya se encuentra registrado, intente con uno diferente" });
    }

    // Crear usuario (el hash se hace en el pre('save') del modelo)
    const nuevoUsuario = new Usuario({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: email.toLowerCase().trim(),
      password: password
    });
    await nuevoUsuario.save();

    // Generar JWT (si tu helper es async, usa await)
    const token = await crearJWT(nuevoUsuario._id);

    return res.status(201).json({
      msg: "Usuario registrado correctamente",
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        apellido: nuevoUsuario.apellido,
        email: nuevoUsuario.email
      },
      token
    });
  } catch (error) {
    console.error("Error en el registro:", error);
    return res.status(500).json({ msg: "Error en el servidor" });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Lo sentimos, debes llenar todos los campos" });
    }

    // Seleccionar la contraseña aunque tenga select:false en el esquema
    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!usuario) {
      return res.status(404).json({ msg: "Lo sentimos, el usuario no se encuentra registrado" });
    }

    // Comparar hash
    const esCorrecto = await bcrypt.compare(password, usuario.password);
    if (!esCorrecto) {
      return res.status(401).json({ msg: "Lo sentimos, el password no es el correcto" });
    }

    const token = await crearJWT(usuario._id);

    return res.status(200).json({
      _id: usuario._id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      token
    });
  } catch (error) {
    console.error("Error en el login:", error);
    return res.status(500).json({ msg: "Error en el servidor" });
  }
};