require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { notFound, errorHandler } = require('./middleware/errorHandler');
const prisma = require('./lib/prisma');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');

const app = express();

// ==========================================
// SEGURIDAD Y MIDDLEWARES GLOBALES
// ==========================================
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Limitar peticiones para prevenir abuso / fuerza bruta
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 300,
  message: {
    success: false,
    message: 'Demasiadas peticiones, intenta de nuevo más tarde.',
  },
});
app.use('/api', limiter);

// Rate limit más estricto para login/registro (previene fuerza bruta)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Demasiados intentos. Intenta de nuevo en unos minutos.',
  },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ==========================================
// RUTA RAÍZ / HEALTHCHECK
// ==========================================
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API LMS - Plataforma de Cursos funcionando correctamente 🚀',
    version: '1.0.0',
    docs: '/api',
  });
});

app.get('/api', (req, res) => {
  res.json({
    success: true,
    endpoints: {
      auth: '/api/auth [POST /register, POST /login, GET /me, PUT /me]',
      users: '/api/users [ADMIN]',
      courses: '/api/courses',
      lessons: '/api/courses/:courseId/lessons',
      enrollments: '/api/enrollments',
    },
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, database: 'conectada', status: 'ok' });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, database: 'desconectada', error: error.message });
  }
});

// ==========================================
// RUTAS DE LA API
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// ==========================================
// MANEJO DE ERRORES
// ==========================================
app.use(notFound);
app.use(errorHandler);

// ==========================================
// INICIAR SERVIDOR
// ==========================================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en modo ${process.env.NODE_ENV || 'development'} en puerto ${PORT}`);
});

// Cierre limpio de conexiones
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close(() => {
    console.log('Servidor cerrado correctamente.');
    process.exit(0);
  });
});

module.exports = app;
