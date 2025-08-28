
# Sistema de Gestión de Citas Médicas — Backend (Node.js + Express + MongoDB)

Backend del **Sistema de Gestión de Citas Médicas** (TSDS – 2025-A). Implementa autenticación con **JWT** y CRUD para **Pacientes**, **Especialidades** y **Citas** siguiendo una arquitectura **MVC**.

> **Stack:** Node.js, Express, MongoDB/Mongoose, JWT (HS256), bcryptjs, CORS, dotenv, morgan  
> **Fecha:** 2025-08-28 15:32:38Z (UTC)

---

## Tabla de Contenidos
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Variables de Entorno](#variables-de-entorno)
- [Estructura de Carpetas](#estructura-de-carpetas)
- [Modelos de Datos (Mongoose)](#modelos-de-datos-mongoose)
- [Autenticación y Uso del Token](#autenticación-y-uso-del-token)
- [Convenciones de Respuesta y Errores](#convenciones-de-respuesta-y-errores)
- [Endpoints](#endpoints)
  - [Usuarios](#usuarios)
  - [Pacientes](#pacientes)
  - [Especialidades](#especialidades)
  - [Citas](#citas)
- [Ejemplos Rápidos (cURL)](#ejemplos-rápidos-curl)
- [Pruebas Manuales (Postman / VS Code)](#pruebas-manuales-postman--vs-code)
- [Pruebas de Rendimiento (Artillery)](#pruebas-de-rendimiento-artillery)
- [Scripts del Proyecto](#scripts-del-proyecto)
- [Buenas Prácticas y Producción](#buenas-prácticas-y-producción)
- [Licencia](#licencia)

---

## Requisitos
- **Node.js** 18+ (LTS recomendado)
- **MongoDB** 6+ (local o Atlas)
- **npm**

---

## Instalación
```bash
git clone <URL_DEL_REPOSITORIO>
cd <CARPETA_DEL_PROYECTO>
npm install

# Copiar variables de entorno de ejemplo y configurar
cp .env.example .env

# Desarrollo
npm run dev     # (requiere nodemon)
# o
node src/index.js
```

---

## Variables de Entorno
Archivo **.env** (ejemplo):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/clinicadb

# JWT
JWT_SECRET=tu_secreto_super_seguro
JWT_EXPIRES=12h

# CORS (varios orígenes separados por coma)
CORS_ORIGIN=http://localhost:5173,https://frontend-plantilla-1.onrender.com

NODE_ENV=development
```
**Notas:**
- `JWT_SECRET` es obligatorio.
- `JWT_EXPIRES` configurable (ej. `8h`, `1d`).

---

## Estructura de Carpetas
```
src/
  controllers/
    usuarioController.js
    pacientesController.js
    especialidadesController.js
    citasController.js
  models/
    usuario.js
    pacientes.js
    especialidades.js
    citas.js
  middlewares/
    verificarJWT.js
    requiereRol.js              # (opcional)
  helpers/
    crearJWT.js
  routers/
    index.js
    usuariosRoutes.js
    pacientes.js
    especialidades.js
    citas.js
  server.js
  database.js
  index.js
```
- **server.js**: Express, middlewares, CORS, `app.use("/api", apiRouter)`
- **index.js**: conexión a MongoDB y arranque del servidor
- **database.js**: conexión Mongoose
- **routers/**: routers por recurso, montados en `/api`
- **controllers/**: lógica de cada módulo
- **models/**: esquemas Mongoose
- **middlewares/**: auth JWT, roles (opcional)
- **helpers/**: utilidades (JWT, etc.)

---

## Modelos de Datos (Mongoose)

### Usuario (`models/usuario.js`)
Campos:  
- `nombre: String(<=30), required, trim`
- `apellido: String(<=30), required, trim`
- `email: String(<=60), required, lowercase, unique`
- `password: String, required, select:false` (hash con **bcrypt** en `pre('save')`)
- `token: String|null` (opcional)

Métodos:  
- `matchPassword(plain) → boolean`  
- `crearToken() → string` (opcional)

### Paciente (`models/pacientes.js`)
- `nombre, apellido: String(<=50), required, trim`
- `fecha_nacimiento: Date, required`
- `genero: 'M'|'F'|'X', required`
- `ciudad: String(<=50), required, trim`
- `direccion: String(<=100), required, trim`
- `telefono: String, required` (solo números)
- `email: String(<=60), required, lowercase`

Índices útiles: texto por `nombre/apellido`, y por `apellido,nombre`.

### Especialidad (`models/especialidades.js`)
- `codigo: String(<=20), required, unique, trim` (solo letras/números/guion/guion_bajo)
- `nombre: String(<=50), required, unique, trim` (solo letras y espacios)
- `descripcion: String(<=100), required, trim`

### Cita (`models/citas.js`)
- `codigo: String(<=20), required, unique, trim`
- `descripcion: String(<=100), opcional`
- `paciente: ObjectId -> Pacientes, required`
- `especialidad: ObjectId -> Especialidades, required`
- `fecha: Date, required` (ISO8601)
- `estado: 'PENDIENTE'|'CONFIRMADA'|'CANCELADA' (default: 'PENDIENTE')`

Índice compuesto recomendado: **unique** `{{ paciente, especialidad, fecha }}`.

---

## Autenticación y Uso del Token
- **Registro**: `POST /api/usuarios/registro` (crea usuario y retorna token)
- **Login**: `POST /api/usuarios/login` (retorna token)
- **Usar token** en módulos protegidos:
```
Authorization: Bearer <TOKEN_JWT>
```
**Detalles del token:**
- Algoritmo: HS256
- Claims: `{{ id, rol? }}`
- Expiración: `JWT_EXPIRES` (por defecto 12h)

---

## Convenciones de Respuesta y Errores
**Éxito genérico**
```json
{{ "msg": "Texto de éxito", "data": {{ /* recurso */ }} }}
```
o listas `[]` (GET colección).

**Error genérico**
```json
{{ "msg": "Detalle del error" }}
```
**Códigos:**
- `200 OK`, `201 Created`
- `400 Bad Request` (validación)
- `401 Unauthorized` (token faltante/incorrecto/expirado)
- `404 Not Found`
- `409 Conflict` (duplicados)
- `500 Server Error`

---

## Endpoints
**Base URL:** `http://localhost:3000/api`

### Usuarios
#### POST `/usuarios/registro`  *(público)*
**Body**
```json
{{
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@example.com",
  "password": "Secret123!"
}}
```
**Respuestas**
- `201` `{{ "msg": "...", "usuario": {{ "_id":"...", "nombre":"...", "apellido":"...", "email":"..." }}, "token": "..." }}`
- `400`, `500`

#### POST `/usuarios/login`  *(público)*
**Body**
```json
{{
  "email": "juan@example.com",
  "password": "Secret123!"
}}
```
**Respuestas**
- `200` `{{ "_id":"...", "nombre":"...", "apellido":"...", "email":"...", "token":"..." }}`
- `404` usuario no existe
- `401` password incorrecto

---

### Pacientes  *(protegido con JWT)*
#### POST `/pacientes`
**Body**
```json
{{
  "nombre": "María",
  "apellido": "Gómez",
  "fecha_nacimiento": "1995-05-05",
  "genero": "F",
  "ciudad": "Quito",
  "direccion": "Av. Siempre Viva 123",
  "telefono": "0987654321",
  "email": "maria.gomez@example.com"
}}
```
**Respuestas**: `201` (creado con `data`), `400/401/409/500`

#### GET `/pacientes`
- **Query opcional**: `search` (si se implementa), `page`, `limit`  
**Respuestas**: `200` `[]`, `401`

#### GET `/pacientes/:id`
**Respuestas**: `200` `{{...}}`, `404`, `401`

#### PUT `/pacientes/:id`
**Body**: mismo formato que **POST /pacientes**  
**Respuestas**: `200`, `400/404/401`

#### DELETE `/pacientes/:id`
**Respuestas**: `200`, `404`, `401`

---

### Especialidades  *(protegido con JWT)*
#### POST `/especialidades`
**Body**
```json
{{
  "codigo": "CARDIO",
  "nombre": "Cardiologia",
  "descripcion": "Atención del corazón"
}}
```
**Respuestas**: `201`, `400/401/409`

#### GET `/especialidades` → `200` `[]`
#### GET `/especialidades/:id` → `200` `{{...}}`
#### PUT `/especialidades/:id`
**Body**
```json
{{
  "codigo": "CARDIO",
  "nombre": "Cardiologia",
  "descripcion": "Atención cardio y vascular"
}}
```
**Respuestas**: `200`, `400/404/409`
#### DELETE `/especialidades/:id` → `200`, `404`

---

### Citas  *(protegido con JWT)*
#### POST `/citas`
**Body**
```json
{{
  "codigo": "CITA-001",
  "descripcion": "Control",
  "paciente": "<ID_PACIENTE>",
  "especialidad": "<ID_ESPECIALIDAD>",
  "fecha": "2025-09-01T14:00:00Z",
  "estado": "PENDIENTE"
}}
```
**Respuestas**: `201`, `400/401/404/409`

#### GET `/citas`
**Query opcional**
- `paciente=<ID>`
- `especialidad=<ID>`
- `estado=PENDIENTE|CONFIRMADA|CANCELADA`
- `desde=YYYY-MM-DDTHH:mm:ssZ`
- `hasta=YYYY-MM-DDTHH:mm:ssZ`

**Respuestas**: `200` `[]`, `401`

#### GET `/citas/:id` → `200`, `404`  
#### PUT `/citas/:id`
**Body**
```json
{{
  "codigo": "CITA-001",
  "descripcion": "Control anual",
  "paciente": "<ID_PACIENTE>",
  "especialidad": "<ID_ESPECIALIDAD>",
  "fecha": "2025-09-01T14:00:00Z",
  "estado": "CONFIRMADA"
}}
```
**Respuestas**: `200`, `400/401/404/409`

#### DELETE `/citas/:id` → `200`, `404`

---

## Ejemplos Rápidos (cURL)
```bash
# Registro
curl -X POST http://localhost:3000/api/usuarios/registro   -H "Content-Type: application/json"   -d '{{"nombre":"Juan","apellido":"Pérez","email":"juan@example.com","password":"Secret123!"}}'

# Login (captura token)
TOKEN=$(curl -s -X POST http://localhost:3000/api/usuarios/login   -H "Content-Type: application/json"   -d '{{"email":"juan@example.com","password":"Secret123!"}}' | jq -r .token)

# Crear paciente (requiere token)
curl -X POST http://localhost:3000/api/pacientes   -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN"   -d '{{"nombre":"María","apellido":"Gómez","fecha_nacimiento":"1995-05-05","genero":"F","ciudad":"Quito","direccion":"Av. Siempre Viva 123","telefono":"0987654321","email":"maria.gomez@example.com"}}'
```

---

## Pruebas Manuales (Postman / VS Code)
- **Colección Postman** de la API (con variables y flujos): `Clinica_API_Postman_Collection.json`
- **VS Code REST Client**: `api_tests.http` con requests y variable `@token`

> Importa/abre los archivos y ejecuta: Registro → Login → CRUD.

---

## Pruebas de Rendimiento (Artillery)
- Archivo: `test-performance.yml` con escenarios de registro/login y CRUD.
- Ejecutar en local:
```bash
npx artillery run -e local test-performance.yml
```
- Producción (usa el `target` por defecto del YAML):
```bash
npx artillery run test-performance.yml
```

---

## Scripts del Proyecto
```json
{{
  "scripts": {{
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "lint": "eslint ."
  }}
}}
```

---

## Buenas Prácticas y Producción
- Restringir **CORS** a dominios válidos del frontend.
- Mantener **JWT_SECRET** robusto y rotarlo periódicamente.
- Activar logs en `combined` y monitoreo con healthcheck (`GET /`).
- Asegurar índices en Mongo: `usuarios.email`, `especialidades.codigo`, `especialidades.nombre`, `citas (paciente,especialidad,fecha)`.
- Manejar errores de duplicados (Mongo 11000) mapeando a `409 Conflict`.

---