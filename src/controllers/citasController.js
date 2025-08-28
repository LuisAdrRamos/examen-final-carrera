// src/controllers/citasController.js
import mongoose from "mongoose";
import Cita from "../models/citas.js";
import Paciente from "../models/pacientes.js";
import Especialidad from "../models/especialidades.js";

// util para validar fecha y “futuro” (ajústalo si aceptas hoy/ahora)
const isValidDate = (d) => !Number.isNaN(new Date(d).getTime());

/**
 * POST /api/citas
 * Body: { codigo, descripcion?, paciente, especialidad, fecha, estado? }
 */
export const crearCita = async (req, res) => {
  try {
    const { codigo, descripcion, paciente, especialidad, fecha, estado } = req.body;

    // Validaciones explícitas (tu estilo)
    if (!codigo || !paciente || !especialidad || !fecha) {
      return res.status(400).json({ msg: "Lo sentimos, debe llenar todos los datos" });
    }

    // Validación de ObjectIds
    if (!mongoose.Types.ObjectId.isValid(paciente)) {
      return res.status(400).json({ msg: "El paciente no es válido" });
    }
    if (!mongoose.Types.ObjectId.isValid(especialidad)) {
      return res.status(400).json({ msg: "La especialidad no es válida" });
    }

    // Validar existencia de paciente y especialidad
    const [pacienteDoc, especialidadDoc] = await Promise.all([
      Paciente.findById(paciente).lean(),
      Especialidad.findById(especialidad).lean()
    ]);
    if (!pacienteDoc) return res.status(404).json({ msg: "Paciente no encontrado" });
    if (!especialidadDoc) return res.status(404).json({ msg: "Especialidad no encontrada" });

    // Validar fecha
    if (!isValidDate(fecha)) return res.status(400).json({ msg: "Fecha inválida" });

    // Validar estado (opcional; por defecto el esquema usa 'PENDIENTE')
    const estadosValidos = ["PENDIENTE", "CONFIRMADA", "CANCELADA"];
    if (estado && !estadosValidos.includes(estado)) {
      return res.status(400).json({ msg: "Estado inválido" });
    }

    // Unicidad por codigo
    const existeCodigo = await Cita.findOne({ codigo: codigo.trim() }).lean();
    if (existeCodigo) {
      return res.status(400).json({ msg: "Ya existe una cita con ese código" });
    }

    // Evitar duplicado exacto paciente + especialidad + fecha
    const duplicada = await Cita.findOne({
      paciente,
      especialidad,
      fecha: new Date(fecha)
    }).lean();
    if (duplicada) {
      return res.status(409).json({ msg: "Ya existe una cita para ese paciente, especialidad y fecha" });
    }

    const nueva = new Cita({
      codigo: codigo.trim(),
      descripcion: descripcion?.trim(),
      paciente,
      especialidad,
      fecha: new Date(fecha),
      estado
    });

    const guardada = await nueva.save();

    return res.status(201).json({
      msg: "Cita creada exitosamente",
      cita: guardada
    });
  } catch (error) {
    console.error("crearCita error:", error);
    return res.status(500).json({ msg: "Error del servidor" });
  }
};

/**
 * GET /api/citas
 * Query opcionales: paciente, especialidad, estado, desde, hasta
 */
export const verCitas = async (req, res) => {
  try {
    const { paciente, especialidad, estado, desde, hasta } = req.query;
    const filtro = {};

    if (paciente && mongoose.Types.ObjectId.isValid(paciente)) filtro.paciente = paciente;
    if (especialidad && mongoose.Types.ObjectId.isValid(especialidad)) filtro.especialidad = especialidad;
    if (estado) filtro.estado = estado;

    if (desde || hasta) {
      filtro.fecha = {};
      if (desde && isValidDate(desde)) filtro.fecha.$gte = new Date(desde);
      if (hasta && isValidDate(hasta)) filtro.fecha.$lte = new Date(hasta);
    }

    const lista = await Cita.find(filtro)
      .populate("paciente", "nombre apellido email telefono")
      .populate("especialidad", "codigo nombre")
      .select("-createdAt -updatedAt -__v")
      .sort({ fecha: 1 })
      .lean();

    return res.json(lista);
  } catch (error) {
    console.error("verCitas error:", error);
    return res.status(500).json({ msg: "Hubo un error al listar las citas" });
  }
};

/**
 * GET /api/citas/:id
 */
export const detalleCita = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(404).json({ msg: "Cita no encontrada" });

    const cita = await Cita.findById(id)
      .populate("paciente", "nombre apellido email telefono")
      .populate("especialidad", "codigo nombre")
      .select("-createdAt -updatedAt -__v")
      .lean();

    if (!cita) return res.status(404).json({ msg: "Cita no encontrada" });

    return res.status(200).json(cita);
  } catch (error) {
    console.error("detalleCita error:", error);
    return res.status(500).json({ msg: "Error en el servidor" });
  }
};

/**
 * PUT /api/citas/:id
 * Body: { codigo, descripcion?, paciente, especialidad, fecha, estado? }
 */
export const actualizarCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { codigo, descripcion, paciente, especialidad, fecha, estado } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "ID de cita no válido" });
    }

    // Validaciones explícitas (mismo estilo)
    if (!codigo || !paciente || !especialidad || !fecha) {
      return res.status(400).json({ msg: "Lo sentimos, debe llenar todos los datos" });
    }

    // Validar ObjectIds y existencia
    if (!mongoose.Types.ObjectId.isValid(paciente)) {
      return res.status(400).json({ msg: "El paciente no es válido" });
    }
    if (!mongoose.Types.ObjectId.isValid(especialidad)) {
      return res.status(400).json({ msg: "La especialidad no es válida" });
    }
    const [pacienteDoc, especialidadDoc] = await Promise.all([
      Paciente.findById(paciente).lean(),
      Especialidad.findById(especialidad).lean()
    ]);
    if (!pacienteDoc) return res.status(404).json({ msg: "Paciente no encontrado" });
    if (!especialidadDoc) return res.status(404).json({ msg: "Especialidad no encontrada" });

    if (!isValidDate(fecha)) return res.status(400).json({ msg: "Fecha inválida" });

    // Estado válido (si viene)
    const estadosValidos = ["PENDIENTE", "CONFIRMADA", "CANCELADA"];
    if (estado && !estadosValidos.includes(estado)) {
      return res.status(400).json({ msg: "Estado inválido" });
    }

    // Conflictos:
    // 1) Código único en otra cita
    const conflictoCodigo = await Cita.findOne({
      _id: { $ne: id },
      codigo: codigo.trim()
    }).lean();
    if (conflictoCodigo) {
      return res.status(400).json({ msg: "Ya existe una cita con ese código" });
    }

    // 2) Duplicado exacto paciente + especialidad + fecha en OTRO doc
    const conflictoPEF = await Cita.findOne({
      _id: { $ne: id },
      paciente,
      especialidad,
      fecha: new Date(fecha)
    }).lean();
    if (conflictoPEF) {
      return res.status(409).json({ msg: "Ya existe una cita para ese paciente, especialidad y fecha" });
    }

    const actualizada = await Cita.findByIdAndUpdate(
      id,
      {
        codigo: codigo.trim(),
        descripcion: descripcion?.trim(),
        paciente,
        especialidad,
        fecha: new Date(fecha),
        ...(estado ? { estado } : {})
      },
      { new: true }
    );

    if (!actualizada) return res.status(404).json({ msg: "Cita no encontrada" });

    return res.status(200).json({ msg: "Cita actualizada con éxito", cita: actualizada });
  } catch (error) {
    console.error("actualizarCita error:", error);
    return res.status(500).json({ msg: "Ocurrió un error" });
  }
};

/**
 * DELETE /api/citas/:id
 */
export const eliminarCita = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ msg: "ID de cita no válido" });

    const eliminada = await Cita.findByIdAndDelete(id);
    if (!eliminada) return res.status(404).json({ msg: "Cita no encontrada" });

    return res.status(200).json({ msg: "Cita eliminada correctamente" });
  } catch (error) {
    console.error("eliminarCita error:", error);
    return res.status(500).json({ msg: "Ocurrió un error" });
  }
};