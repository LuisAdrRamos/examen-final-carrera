// src/controllers/pacientesController.js
import mongoose from "mongoose";
import Usuario from "../models/usuarios.js";
import Paciente from "../models/pacientes.js"; // tu modelo default export

// util para formatear fecha a YYYY-MM-DD
const toISODate = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

// POST /api/pacientes
export const crearPaciente = async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            fecha_nacimiento,
            ciudad,
            direccion,
            telefono,
            email,
            genero,
        } = req.body;

        // Validaciones explícitas
        if (
            !nombre ||
            !apellido ||
            !fecha_nacimiento ||
            !ciudad ||
            !direccion ||
            !telefono ||
            !email ||
            !genero
        ) {
            return res
                .status(400)
                .json({ msg: "Lo sentimos, debe llenar todos los datos" });
        }

        const soloLetras = /^[a-zA-ZÀ-ÿ\s]+$/;
        if (!soloLetras.test(nombre) || !soloLetras.test(apellido)) {
            return res.status(400).json({
                msg: "El nombre y apellido solo pueden contener letras y espacios",
            });
        }

        const soloNumeros = /^[0-9]+$/;
        if (!soloNumeros.test(telefono)) {
            return res
                .status(400)
                .json({ msg: "Asegúrese de ingresar solo números en el teléfono" });
        }

        // Email no debe existir ni en usuarios ni en pacientes
        const emailLower = email.toLowerCase().trim();
        const emailEnUsuarios = await Usuario.findOne({ email: emailLower });
        if (emailEnUsuarios) {
            return res.status(400).json({
                msg: "Lo sentimos, el email parece que ha sido registrado en una cuenta de usuario",
            });
        }

        const emailEnPacientes = await Paciente.findOne({ email: emailLower });
        if (emailEnPacientes) {
            return res
                .status(400)
                .json({ msg: "Lo sentimos, el email ya se encuentra registrado" });
        }

        const telEnPacientes = await Paciente.findOne({ telefono });
        if (telEnPacientes) {
            return res.status(400).json({
                msg: "Lo sentimos, el teléfono ya se encuentra registrado",
            });
        }

        const nuevoPaciente = new Paciente({
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            fecha_nacimiento,
            ciudad: ciudad.trim(),
            direccion: direccion.trim(),
            telefono: telefono.trim(),
            email: emailLower,
            genero,
        });

        const saved = await nuevoPaciente.save();

        return res
            .status(201)
            .json({ msg: "El paciente fue registrado exitosamente", data: saved });
    } catch (error) {
        console.error("crearPaciente error:", error);
        return res
            .status(500)
            .json({ msg: "Hubo un error al registrar el paciente" });
    }
};

// GET /api/pacientes
export const verPacientes = async (_req, res) => {
    try {
        const lista = await Paciente.find()
            .select("-createdAt -updatedAt -__v")
            .lean();

        const formateados = lista.map((p) => ({
            ...p,
            fecha_nacimiento: toISODate(p.fecha_nacimiento),
        }));

        return res.json(formateados);
    } catch (error) {
        console.error("verPacientes error:", error);
        return res
            .status(500)
            .json({ msg: "Hubo un error al mostrar los pacientes" });
    }
};

// GET /api/pacientes/:id
export const detallePacientes = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id))
            return res
                .status(404)
                .json({ msg: "Lo sentimos, no se encuentra registrado el paciente" });

        const paciente = await Paciente.findById(id)
            .select("-createdAt -updatedAt -__v")
            .lean();

        if (!paciente)
            return res
                .status(404)
                .json({ msg: "Lo sentimos, no se encuentra registrado el paciente" });

        return res.status(200).json({
            ...paciente,
            fecha_nacimiento: toISODate(paciente.fecha_nacimiento),
        });
    } catch (error) {
        console.error("detallePacientes error:", error);
        return res.status(500).json({ msg: "Error en el servidor" });
    }
};

// PUT /api/pacientes/:id
export const actualizarPacientes = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id))
            return res
                .status(400)
                .json({ msg: "No se ha encontrado a un paciente con ese id" });

        const {
            nombre,
            apellido,
            fecha_nacimiento,
            ciudad,
            direccion,
            telefono,
            email,
            genero,
        } = req.body;

        if (
            !nombre ||
            !apellido ||
            !fecha_nacimiento ||
            !ciudad ||
            !direccion ||
            !telefono ||
            !email ||
            !genero
        ) {
            return res
                .status(400)
                .json({ msg: "Lo sentimos, debe llenar todos los datos" });
        }

        // Verificamos conflictos de email/telefono con OTROS pacientes
        const emailLower = email.toLowerCase().trim();
        const conflictoEmail = await Paciente.findOne({
            _id: { $ne: id },
            email: emailLower,
        });
        if (conflictoEmail)
            return res
                .status(400)
                .json({ msg: "El email ya se encuentra registrado" });

        const conflictoTelefono = await Paciente.findOne({
            _id: { $ne: id },
            telefono,
        });
        if (conflictoTelefono)
            return res
                .status(400)
                .json({ msg: "El teléfono ya se encuentra registrado" });

        const actualizado = await Paciente.findByIdAndUpdate(
            id,
            {
                nombre: nombre.trim(),
                apellido: apellido.trim(),
                fecha_nacimiento,
                ciudad: ciudad.trim(),
                direccion: direccion.trim(),
                telefono: telefono.trim(),
                email: emailLower,
                genero,
            },
            { new: true }
        );

        if (!actualizado)
            return res
                .status(404)
                .json({ msg: "Lo sentimos, no se encuentra registrado el paciente" });

        return res
            .status(200)
            .json({ msg: "Se ha actualizado la información del paciente", data: actualizado });
    } catch (error) {
        console.error("actualizarPacientes error:", error);
        return res.status(500).json({ msg: "Error en el servidor" });
    }
};

// DELETE /api/pacientes/:id
export const eliminarPacientes = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id))
            return res
                .status(404)
                .json({ msg: "Lo sentimos, no se ha encontrado al paciente" });

        const eliminado = await Paciente.findByIdAndDelete(id);
        if (!eliminado)
            return res
                .status(404)
                .json({ msg: "Lo sentimos, no se ha encontrado al paciente" });

        // TIP: si vas a impedir borrar pacientes con citas, valida aquí contra el modelo Citas.

        return res
            .status(200)
            .json({ msg: "El registro del paciente ha sido eliminado exitosamente" });
    } catch (error) {
        console.error("eliminarPacientes error:", error);
        return res.status(500).json({ msg: "Error en el servidor" });
    }
};
