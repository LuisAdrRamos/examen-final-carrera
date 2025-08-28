import mongoose, { Schema, model } from 'mongoose';

const citasSchema = new Schema({
    codigo: { type: String, required: true, trim: true, maxlength: 20, unique: true },
    descripcion: { type: String, trim: true, maxlength: 100 },
    paciente: { type: mongoose.Schema.Types.ObjectId, ref: 'Pacientes', required: true },
    especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidades', required: true },
    fecha: { type: Date, required: true }, // día y hora de la cita
    estado: { type: String, enum: ['PENDIENTE', 'CONFIRMADA', 'CANCELADA'], default: 'PENDIENTE' }
}, { timestamps: true });

// Evitar duplicados exactos (mismo paciente, misma especialidad, misma fecha)
citasSchema.index({ paciente: 1, especialidad: 1, fecha: 1 }, { unique: true });
// Filtros comunes
citasSchema.index({ fecha: 1 });
citasSchema.index({ paciente: 1 });
citasSchema.index({ especialidad: 1 });

export default model('Citas', citasSchema);