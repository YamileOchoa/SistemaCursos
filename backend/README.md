# 📚 LMS Backend — Plataforma de Cursos (Módulo 5)

Backend REST API para una plataforma educativa (LMS), construido con **Node.js + Express + PostgreSQL (Prisma ORM)**.
Incluye autenticación segura con **JWT + bcrypt**, control de acceso por **roles** (Administrador, Docente, Estudiante), y CRUD completo de **Cursos, Lecciones e Inscripciones** con seguimiento de avance.

---

## 🧱 Stack Tecnológico

- **Node.js** + **Express** — servidor y API REST
- **PostgreSQL** + **Prisma ORM** — base de datos relacional y capa de acceso a datos
- **JWT (jsonwebtoken)** — autenticación basada en tokens
- **bcryptjs** — hash seguro de contraseñas
- **express-validator** — validación de datos de entrada
- **helmet**, **cors**, **express-rate-limit** — seguridad HTTP
- **morgan** — logging de peticiones

---

## 📂 Estructura del proyecto

```
lms-backend/
├── prisma/
│   ├── schema.prisma       # Modelos de datos (User, Course, Lesson, Enrollment, LessonProgress)
│   └── seed.js             # Script para crear usuarios y datos de prueba
├── src/
│   ├── config/
│   ├── controllers/        # Lógica de negocio
│   ├── lib/
│   │   └── prisma.js       # Cliente Prisma (singleton)
│   ├── middleware/
│   │   ├── auth.js         # Verificación JWT
│   │   ├── roles.js        # Autorización por rol
│   │   ├── validate.js     # Manejo de errores de validación
│   │   └── errorHandler.js # Manejo centralizado de errores
│   ├── routes/
│   ├── utils/
│   │   └── generateToken.js
│   └── server.js           # Punto de entrada de la aplicación
├── .env.example
├── package.json
└── README.md
```

---

## 🗄️ Modelo de datos (entidades)

| Entidad          | Descripción                                                     |
|-------------------|------------------------------------------------------------------|
| **User**          | Usuarios del sistema (admin, docente, estudiante)                |
| **Course**        | Cursos creados por un docente                                    |
| **Lesson**        | Lecciones/contenido de un curso                                  |
| **Enrollment**    | Inscripción de un estudiante a un curso                          |
| **LessonProgress**| Seguimiento del avance de cada lección dentro de una inscripción |

---

## 🚀 Instalación local

### 1. Requisitos previos
- Node.js 18+
- Una base de datos PostgreSQL (puedes usar una gratuita en [Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app) o [Render](https://render.com))

### 2. Clonar e instalar dependencias
```bash
cd lms-backend
npm install
```

### 3. Configurar variables de entorno
Copia `.env.example` a `.env` y completa los valores:
```bash
cp .env.example .env
```

Variables principales:
```env
DATABASE_URL=postgresql://usuario:password@host:5432/lms_db?schema=public
JWT_SECRET=un_secreto_largo_y_aleatorio
FRONTEND_URL=http://localhost:3000
```

### 4. Ejecutar migraciones de Prisma
Esto crea las tablas en tu base de datos según `prisma/schema.prisma`:
```bash
npx prisma migrate dev --name init
```

### 5. Poblar la base de datos (usuarios de prueba)
```bash
npm run seed
```

Esto crea 3 usuarios (credenciales configurables en `.env`):

| Rol           | Email                  | Password         |
|---------------|-------------------------|-------------------|
| Administrador | admin@lms.com          | Admin123!         |
| Docente       | docente@lms.com        | Docente123!       |
| Estudiante    | estudiante@lms.com     | Estudiante123!    |

### 6. Levantar el servidor
```bash
npm run dev     # con recarga automática (nodemon)
npm start       # modo producción
```

El servidor corre por defecto en `http://localhost:5000`.

---

## 🔐 Autenticación y roles

La API usa **JWT**. Tras iniciar sesión, se recibe un `token` que debe enviarse en cada petición protegida:

```
Authorization: Bearer <token>
```

### Roles y permisos

| Acción                          | Administrador | Docente (dueño) | Estudiante |
|----------------------------------|:---:|:---:|:---:|
| Crear curso                     | ✅ | ✅ | ❌ |
| Editar/eliminar cualquier curso | ✅ | ❌ | ❌ |
| Editar/eliminar su propio curso | ✅ | ✅ | ❌ |
| Crear/editar lecciones          | ✅ | ✅ (sus cursos) | ❌ |
| Inscribirse a un curso          | ❌ | ❌ | ✅ |
| Marcar avance de lección        | ❌ | ❌ | ✅ (su inscripción) |
| Gestionar usuarios               | ✅ | ❌ | ❌ |

---

## 📡 Endpoints principales

### Auth — `/api/auth`
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/register` | Público | Registrar usuario (docente o estudiante) |
| POST | `/login` | Público | Iniciar sesión |
| GET | `/me` | Privado | Obtener perfil propio |
| PUT | `/me` | Privado | Actualizar perfil propio |

### Usuarios — `/api/users` (solo Administrador)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Listar usuarios (filtro `?rol=`) |
| GET | `/:id` | Ver usuario |
| PUT | `/:id` | Actualizar rol/estado |
| DELETE | `/:id` | Eliminar usuario |

### Cursos — `/api/courses`
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/` | Público | Listar cursos (`?search=&categoria=&nivel=`) |
| GET | `/:id` | Público | Detalle del curso + lecciones |
| POST | `/` | Docente/Admin | Crear curso |
| PUT | `/:id` | Docente (dueño)/Admin | Actualizar curso |
| DELETE | `/:id` | Docente (dueño)/Admin | Eliminar curso |

### Lecciones — `/api/courses/:courseId/lessons`
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/` | Público | Listar lecciones del curso |
| GET | `/:id` | Público | Ver lección |
| POST | `/` | Docente (dueño)/Admin | Crear lección |
| PUT | `/:id` | Docente (dueño)/Admin | Editar lección |
| DELETE | `/:id` | Docente (dueño)/Admin | Eliminar lección |

### Inscripciones — `/api/enrollments`
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/` | Estudiante | Inscribirse a un curso |
| GET | `/` | Privado | Listar inscripciones (propias/del curso/todas según rol) |
| GET | `/:id` | Privado | Detalle + avance |
| PUT | `/:id` | Privado | Cambiar estado (cancelar, etc.) |
| POST | `/:id/progress` | Estudiante (dueño) | Marcar lección completa/incompleta (recalcula % de avance) |

---

## ✅ Ejemplo de flujo de prueba

1. **Registrar/Login docente** → obtener token.
2. **Crear curso** con `POST /api/courses` (Authorization: Bearer token del docente).
3. **Agregar lecciones** con `POST /api/courses/:courseId/lessons`.
4. **Login estudiante** → obtener token.
5. **Inscribirse**: `POST /api/enrollments` con `{ "courseId": "..." }`.
6. **Marcar avance**: `POST /api/enrollments/:id/progress` con `{ "lessonId": "...", "completado": true }`.
7. El `porcentajeAvance` de la inscripción se recalcula automáticamente.

Se incluye la colección **`LMS-API.postman_collection.json`** para importar en Postman/Insomnia y probar todos los endpoints.

---

## 🌐 Despliegue en producción (Railway / Render)

1. Sube este proyecto a un repositorio de GitHub.
2. Crea un nuevo servicio en **Railway** o **Render**, conectado al repo.
3. Agrega una base de datos PostgreSQL (Railway/Render la ofrecen integrada, o usa Neon/Supabase).
4. Configura las variables de entorno del `.env.example` en el panel del servicio (¡nunca subas tu `.env` real a GitHub!).
5. Comando de build: `npm install` (ejecuta `prisma generate` automáticamente vía `postinstall`).
6. Ejecuta las migraciones en producción (una vez desplegado, desde la consola del servicio o localmente apuntando a la BD remota):
   ```bash
   npx prisma migrate deploy
   npm run seed
   ```
7. Comando de inicio: `npm start`.
8. Copia la URL pública generada (ej. `https://tu-app.up.railway.app`) y úsala como `NEXT_PUBLIC_API_URL` en el frontend Next.js.
9. En el backend, actualiza `FRONTEND_URL` con la URL de Vercel del frontend para que CORS lo permita.

---

## 🛡️ Seguridad implementada

- Contraseñas hasheadas con **bcrypt** (nunca se guardan en texto plano).
- Autenticación **stateless** con JWT firmado y expiración configurable.
- Middleware `protect` que valida el token en cada ruta privada.
- Middleware `authorize(...)` que restringe acciones según el rol del usuario.
- **helmet** para cabeceras HTTP seguras.
- **CORS** restringido al dominio del frontend.
- **express-rate-limit** para mitigar ataques de fuerza bruta en login/registro.
- Validación de entradas con **express-validator** en todas las rutas de escritura.
- Manejo centralizado de errores (sin exponer detalles sensibles en producción).

---

## 📝 Notas

- Los roles se auto-registran como `docente` o `estudiante`; el rol `administrador` se asigna únicamente mediante el script de `seed` o directamente en la base de datos, por seguridad.
- El campo `porcentajeAvance` de `Enrollment` se recalcula automáticamente cada vez que un estudiante marca una lección como completada.
