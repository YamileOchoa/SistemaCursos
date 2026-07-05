# 🎓 EduBlue — LMS Frontend (Módulo 5: Plataforma de Cursos)

Frontend construido con **Next.js 14 (App Router) + TypeScript + Tailwind CSS**, conectado al backend
**LMS Backend (Node.js + Express + PostgreSQL/Prisma)** ya existente. Implementa autenticación JWT,
protección de rutas por rol, SEO técnico y una interfaz responsive con la paleta de colores solicitada.

---

## 🎨 Paleta de colores

| Nombre    | Hex       | Uso                                         |
|-----------|-----------|----------------------------------------------|
| `ink`     | `#0A1931` | Texto principal, navbar, botones primarios    |
| `deep`    | `#1A3D63` | Headers, botones activos, acentos oscuros     |
| `steel`   | `#4A7FA7` | Enlaces, hover, foco, elementos interactivos  |
| `mist`    | `#B3CFE5` | Fondos secundarios, badges, bordes            |
| `cloud`   | `#F6FAFD` | Fondo general de la aplicación                |

Definidos en `tailwind.config.ts` y usados como `bg-ink`, `text-deep`, `bg-mist`, etc.

---

## 🧱 Stack técnico

- **Next.js 14** (App Router, Server Components + Client Components)
- **TypeScript**
- **Tailwind CSS** (tema personalizado con la paleta anterior)
- **js-cookie** — manejo del JWT en cookies (compatible con `middleware.ts`)
- **next/font** — Google Fonts (`Inter` + `Fraunces`) auto-hospedadas, sin layout shift
- **next/image** — optimización automática de imágenes
- Metadata API de Next.js, `sitemap.ts` y `robots.ts` para SEO técnico

---

## 📂 Estructura del proyecto

```
lms-frontend/
├── middleware.ts               # Protección de rutas por sesión/rol
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Layout raíz + metadata global + fuentes
│   │   ├── page.tsx             # Landing pública
│   │   ├── sitemap.ts           # Sitemap dinámico (incluye cursos)
│   │   ├── robots.ts            # robots.txt generado
│   │   ├── login/               # Inicio de sesión
│   │   ├── register/            # Registro (docente / estudiante)
│   │   ├── courses/             # Catálogo público + detalle + lecciones
│   │   ├── dashboard/
│   │   │   ├── admin/           # Gestión de usuarios y cursos
│   │   │   ├── docente/         # Mis cursos, crear/editar, lecciones, alumnos
│   │   │   └── estudiante/      # Mis inscripciones y avance
│   │   ├── profile/             # Editar perfil propio
│   │   └── unauthorized/        # Página 403
│   ├── components/              # Navbar, Footer, forms, tarjetas, etc.
│   ├── context/AuthContext.tsx  # Sesión JWT (login/register/logout/refresh)
│   ├── lib/api.ts               # Cliente HTTP centralizado hacia el backend
│   ├── lib/utils.ts             # Helpers (roles, fechas, clases)
│   └── types/index.ts           # Tipos compartidos (Usuario, Curso, etc.)
├── .env.example
└── package.json
```

---

## 🔐 Autenticación y rutas protegidas

- El login/registro llaman a `POST /auth/login` y `POST /auth/register` del backend.
- El JWT recibido se guarda en la cookie `lms_token` (y el rol en `lms_role`) mediante `js-cookie`.
- **`middleware.ts`** intercepta `/dashboard/*` y `/profile/*`:
  - Sin cookie de token → redirige a `/login?next=...`
  - Rol incorrecto para `/dashboard/admin`, `/dashboard/docente` o `/dashboard/estudiante` → redirige a `/unauthorized`
- **`ProtectedRoute`** (client-side) refuerza la misma lógica dentro de cada página y muestra un loader mientras se valida la sesión.
- Cada petición autenticada añade `Authorization: Bearer <token>` automáticamente (`src/lib/api.ts`).

## 👥 Roles cubiertos

| Rol            | Panel                    | Puede hacer |
|-----------------|---------------------------|-------------|
| Administrador   | `/dashboard/admin`        | Gestionar usuarios (rol/eliminar), eliminar cualquier curso |
| Docente         | `/dashboard/docente`      | Crear/editar/eliminar sus cursos, gestionar lecciones, ver avance de sus alumnos |
| Estudiante      | `/dashboard/estudiante`   | Ver sus inscripciones, inscribirse a cursos, marcar lecciones completadas |

---

## ⚙️ Configuración

### 1. Variables de entorno

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=https://tu-backend.up.railway.app/api
NEXT_PUBLIC_SITE_URL=https://tu-frontend.vercel.app
NEXT_PUBLIC_SITE_NAME="EduBlue LMS"
```

> ⚠️ **Importante:** revisa `src/lib/api.ts` y ajusta los nombres de campo si tu backend
> responde con una forma distinta (por ejemplo, si `courseId` en tu Prisma se llama `cursoId`,
> o si `/auth/login` no devuelve `{ token, user }` sino otra estructura). El cliente está centralizado
> en un solo archivo para que el ajuste sea rápido.

### 2. Instalación

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. Asegúrate de que tu backend esté corriendo en la URL de `NEXT_PUBLIC_API_URL`
y que `FRONTEND_URL` en el backend apunte a `http://localhost:3000` para que CORS lo permita.

### 3. Build de producción

```bash
npm run build
npm start
```

---

## 🌐 Despliegue en Vercel

1. Sube este proyecto a un repositorio de GitHub (independiente del backend).
2. En [vercel.com](https://vercel.com) → **New Project** → importa el repo.
3. En **Environment Variables**, agrega:
   - `NEXT_PUBLIC_API_URL` → URL pública de tu backend en Railway/Render + `/api`
   - `NEXT_PUBLIC_SITE_URL` → la URL que Vercel te asigne (puedes actualizarla después del primer deploy)
   - `NEXT_PUBLIC_SITE_NAME` → nombre de tu plataforma
4. Deploy. Vercel detecta Next.js automáticamente (build command `next build`, output automático).
5. Copia la URL final de Vercel y actualiza `FRONTEND_URL` en las variables de entorno de tu backend
   (Railway/Render) para que el `cors` del backend acepte peticiones desde el frontend en producción.
6. Verifica `/sitemap.xml` y `/robots.txt` en la URL desplegada.

---

## ✅ Requisitos del laboratorio cubiertos en el frontend

- **Autenticación:** login, registro, JWT en cookies, rutas protegidas por middleware + guard de cliente, roles y permisos por sección.
- **SEO:** `metadata` por página (incluida metadata dinámica en el detalle de curso), `sitemap.ts`, `robots.ts`, imágenes optimizadas con `next/image`, fuentes auto-hospedadas.
- **Backend + Frontend:** todas las pantallas consumen la API REST del backend vía `fetch` (cliente centralizado en `src/lib/api.ts`); CRUD completo de Cursos y Lecciones, e Inscripciones con seguimiento de avance.
- **UX:** diseño responsive (mobile-first), validaciones en formularios, navegación clara por rol, estados de carga y error visibles.
- **Despliegue:** listo para Vercel (frontend) + Railway/Render (backend, ya documentado en tu README de backend).

---

## 🧪 Flujo de prueba sugerido

1. Ir a `/register` → crear un usuario **docente**.
2. Ir a `/dashboard/docente` → **Nuevo curso** → completar y guardar.
3. Dentro del curso → **Agregar lección** (una o más).
4. Cerrar sesión → `/register` → crear un usuario **estudiante**.
5. Ir a `/courses` → abrir el curso creado → **Inscribirme al curso**.
6. Entrar a una lección → **Marcar lección como completada** → verificar que la barra de avance se actualiza.
7. Iniciar sesión con la cuenta `admin@lms.com` (creada por el `seed` del backend) → `/dashboard/admin` →
   revisar la lista de usuarios y cursos, cambiar un rol o eliminar un registro de prueba.

---

## 📝 Notas

- El middleware confía en la cookie `lms_role`, que se sincroniza en cada login/registro y en cada
  `refresh()` del `AuthContext` contra `GET /auth/me`. Si cambias el rol de un usuario desde el panel
  de administrador, ese usuario debe volver a iniciar sesión para que el middleware reconozca el nuevo rol.
- Las imágenes de portada de los cursos son opcionales (`imagenUrl`); si no se define, se muestra una
  ilustración de respaldo generada en SVG con la misma paleta de colores.
