import { Schema, model } from 'mongoose';

const pacientesSchema = new Schema({
    nombre: { type: String, required: true, trim: true, maxlength: 50 },
    apellido: { type: String, required: true, trim: true, maxlength: 50 },
    fecha_nacimiento: { type: Date, required: true },
    genero: { type: String, required: true, enum: ['M', 'F', 'X'], maxlength: 1 },
    ciudad: { type: String, required: true, trim: true, maxlength: 50 },
    direccion: { type: String, required: true, trim: true, maxlength: 100 },
    telefono: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 }
}, { timestamps: true });

// Búsqueda rápida por nombre/apellido/cedula si luego la agregas
pacientesSchema.index({ nombre: 'text', apellido: 'text', email: 1 });
pacientesSchema.index({ apellido: 1, nombre: 1 });

export default model('Pacientes', pacientesSchema);