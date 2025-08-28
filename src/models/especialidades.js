import { Schema, model } from 'mongoose';

const especialidadesSchema = new Schema({
    codigo: { type: String, required: true, trim: true, maxlength: 20, unique: true },
    nombre: { type: String, required: true, trim: true, maxlength: 50, unique: true },
    descripcion: { type: String, required: true, trim: true, maxlength: 100 }
}, { timestamps: true });

especialidadesSchema.index({ nombre: 1 });

export default model('Especialidades', especialidadesSchema);