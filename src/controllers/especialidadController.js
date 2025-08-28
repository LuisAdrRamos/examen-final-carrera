// src/controllers/especialidadesController.js
import mongoose from "mongoose";
import Especialidad from "../models/especialidades.js"; // default export

// POST /api/especialidades
export const crearEspecialidad = async (req, res) => {
  try {
    const { codigo, nombre, descripcion } = req.body;

    // Validaciones explícitas (tu estilo)
    if (!codigo || !nombre || !descripcion) {
      return res.status(400).json({ msg: "Debe llenar todos los campos" });
    }

    const permitidoNombre = /^[a-zA-ZÀ-ÿ\s]+$/;
    if (!permitidoNombre.test(nombre)) {
      return res
        .status(400)
        .json({ msg: "No se permiten caracteres especiales en el nombre" });
    }

    // validar codigo (opcional, pero recomendado)
    const permitidoCodigo = /^[A-Za-z0-9-_]+$/; // letras, números, guion y guion_bajo
    if (!permitidoCodigo.test(codigo)) {
      return res.status(400).json({
        msg: "El código solo admite letras, números, guion y guion bajo",
      });
    }

    // unicidad
    const existeNombre = await Especialidad.findOne({ nombre: nombre.trim() });
    if (existeNombre) {
      return res
        .status(400)
        .json({ msg: "Ya existe una especialidad con ese nombre" });
    }

    const existeCodigo = await Especialidad.findOne({ codigo: codigo.trim() });
    if (existeCodigo) {
      return res
        .status(400)
        .json({ msg: "Ya existe una especialidad con ese código" });
    }

    const nueva = new Especialidad({
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
    });

    const guardada = await nueva.save();
    return res
      .status(201)
      .json({ msg: "Especialidad creada exitosamente", especialidad: guardada });
  } catch (error) {
    console.error("crearEspecialidad error:", error);
    return res.status(500).json({ msg: "Error del servidor" });
  }
};

// GET /api/especialidades
export const obtenerEspecialidad = async (_req, res) => {
  try {
    const lista = await Especialidad.find()
      .select("-createdAt -updatedAt -__v")
      .lean();
    return res.status(200).json(lista);
  } catch (error) {
    console.error("obtenerEspecialidad error:", error);
    return res
      .status(500)
      .json({ msg: "Error al obtener las especialidades" });
  }
};

// GET /api/especialidades/:id
export const detalleEspecialidad = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "No se encontró la especialidad" });
    }

    const especialidad = await Especialidad.findById(id)
      .select("-createdAt -updatedAt -__v")
      .lean();

    if (!especialidad) {
      return res.status(404).json({ msg: "Especialidad no encontrada" });
    }

    return res.status(200).json(especialidad);
  } catch (error) {
    console.error("detalleEspecialidad error:", error);
    return res.status(500).json({ msg: "Error al obtener la especialidad" });
  }
};

// PUT /api/especialidades/:id
export const actualizarEspecialidad = async (req, res) => {
  try {
    const { id } = req.params;
    const { codigo, nombre, descripcion } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "Especialidad no encontrada" });
    }

    // Validaciones al estilo elegido
    if (!codigo || !nombre || !descripcion) {
      return res.status(400).json({ msg: "Debe llenar todos los campos" });
    }

    const permitidoNombre = /^[a-zA-ZÀ-ÿ\s]+$/;
    if (!permitidoNombre.test(nombre)) {
      return res
        .status(400)
        .json({ msg: "No se permiten caracteres especiales en el nombre" });
    }
    const permitidoCodigo = /^[A-Za-z0-9-_]+$/;
    if (!permitidoCodigo.test(codigo)) {
      return res.status(400).json({
        msg: "El código solo admite letras, números, guion y guion bajo",
      });
    }

    // Conflictos con OTROS documentos
    const conflictoNombre = await Especialidad.findOne({
      _id: { $ne: id },
      nombre: nombre.trim(),
    });
    if (conflictoNombre) {
      return res
        .status(400)
        .json({ msg: "Ya existe una especialidad con ese nombre" });
    }

    const conflictoCodigo = await Especialidad.findOne({
      _id: { $ne: id },
      codigo: codigo.trim(),
    });
    if (conflictoCodigo) {
      return res
        .status(400)
        .json({ msg: "Ya existe una especialidad con ese código" });
    }

    const actualizada = await Especialidad.findByIdAndUpdate(
      id,
      {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
      },
      { new: true }
    );

    if (!actualizada) {
      return res.status(404).json({ msg: "Especialidad no encontrada" });
    }

    return res.status(200).json({
      msg: "Especialidad actualizada exitosamente",
      especialidad: actualizada,
    });
  } catch (error) {
    console.error("actualizarEspecialidad error:", error);
    return res.status(500).json({ msg: "Error al actualizar la especialidad" });
  }
};

// DELETE /api/especialidades/:id
export const eliminarEspecialidad = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "Especialidad no encontrada" });
    }

    const eliminada = await Especialidad.findByIdAndDelete(id);
    if (!eliminada) {
      return res.status(404).json({ msg: "Especialidad no encontrada" });
    }

    return res
      .status(200)
      .json({ msg: "Especialidad eliminada exitosamente" });
  } catch (error) {
    console.error("eliminarEspecialidad error:", error);
    return res.status(500).json({ msg: "Error al eliminar la especialidad" });
  }
};
