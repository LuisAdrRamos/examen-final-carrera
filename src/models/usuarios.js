import { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';

const usuarioSchema = new Schema({
    nombre: { type: String, required: true, trim: true, maxlength: 30 },
    apellido: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 60 },
    password: { type: String, required: true, minlength: 6, select: false },
    // opcional: para recuperación de contraseña u otros flujos
    token: { type: String, default: null }
}, { timestamps: true });

// Hash automático si cambia la contraseña
usuarioSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

usuarioSchema.methods.matchPassword = async function (plain) {
    // como password tiene select:false, asegúrate de seleccionar +password al hacer login
    return bcrypt.compare(plain, this.password);
};

usuarioSchema.methods.crearToken = function () {
    const tokenGenerado = Math.random().toString(36).slice(2);
    this.token = tokenGenerado;
    return tokenGenerado;
};

export default model('Usuarios', usuarioSchema);
