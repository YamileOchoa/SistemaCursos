const asyncHandler = require('express-async-handler');
const prisma = require('../lib/prisma');

// @desc    Inscribirse a un curso
// @route   POST /api/enrollments
// @access  Privado/Estudiante
const createEnrollment = asyncHandler(async (req, res) => {
  const { courseId } = req.body;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }

  const yaInscrito = await prisma.enrollment.findUnique({
    where: {
      studentId_courseId: { studentId: req.user.id, courseId },
    },
  });
  if (yaInscrito) {
    res.status(409);
    throw new Error('Ya estás inscrito en este curso.');
  }

  const enrollment = await prisma.enrollment.create({
    data: {
      studentId: req.user.id,
      courseId,
    },
    include: {
      course: { select: { titulo: true, imagen: true } },
    },
  });

  res.status(201).json({ success: true, data: enrollment });
});

// @desc    Listar mis inscripciones (estudiante) o inscripciones de un curso (docente/admin)
// @route   GET /api/enrollments
// @access  Privado
const getEnrollments = asyncHandler(async (req, res) => {
  const { courseId } = req.query;
  const rol = req.user.rol.toLowerCase();

  let where = {};

  if (rol === 'estudiante') {
    // El estudiante solo ve sus propias inscripciones
    where = { studentId: req.user.id };
  } else if (rol === 'docente') {
    // El docente ve las inscripciones de sus cursos
    const misCursos = await prisma.course.findMany({
      where: { docenteId: req.user.id },
      select: { id: true },
    });
    where = { courseId: { in: misCursos.map((c) => c.id) } };
    if (courseId) where = { courseId };
  } else {
    // Administrador ve todo, puede filtrar por curso
    if (courseId) where = { courseId };
  }

  const enrollments = await prisma.enrollment.findMany({
    where,
    include: {
      student: { select: { id: true, nombre: true, email: true } },
      course: { select: { id: true, titulo: true, imagen: true } },
    },
    orderBy: { fechaInscripcion: 'desc' },
  });

  res.json({ success: true, count: enrollments.length, data: enrollments });
});

// @desc    Obtener detalle de una inscripción (incluye avance por lección)
// @route   GET /api/enrollments/:id
// @access  Privado
const getEnrollmentById = asyncHandler(async (req, res) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: req.params.id },
    include: {
      student: { select: { id: true, nombre: true, email: true } },
      course: {
        include: { lecciones: { orderBy: { orden: 'asc' } } },
      },
      progresos: true,
    },
  });

  if (!enrollment) {
    res.status(404);
    throw new Error('Inscripción no encontrada.');
  }

  // Validar propiedad: el estudiante solo puede ver la suya
  const rol = req.user.rol.toLowerCase();
  if (rol === 'estudiante' && enrollment.studentId !== req.user.id) {
    res.status(403);
    throw new Error('No tienes permiso para ver esta inscripción.');
  }

  res.json({ success: true, data: enrollment });
});

// @desc    Actualizar estado de una inscripción (cancelar / reactivar)
// @route   PUT /api/enrollments/:id
// @access  Privado
const updateEnrollment = asyncHandler(async (req, res) => {
  const { estado } = req.body;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: req.params.id },
  });
  if (!enrollment) {
    res.status(404);
    throw new Error('Inscripción no encontrada.');
  }

  const rol = req.user.rol.toLowerCase();
  if (rol === 'estudiante' && enrollment.studentId !== req.user.id) {
    res.status(403);
    throw new Error('No tienes permiso para modificar esta inscripción.');
  }

  const updated = await prisma.enrollment.update({
    where: { id: req.params.id },
    data: { estado: estado.toUpperCase() },
  });

  res.json({ success: true, data: updated });
});

// @desc    Marcar una lección como completada / no completada (seguimiento de avance)
// @route   POST /api/enrollments/:id/progress
// @access  Privado/Estudiante (dueño de la inscripción)
const updateLessonProgress = asyncHandler(async (req, res) => {
  const { lessonId, completado } = req.body;
  const enrollmentId = req.params.id;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
  });
  if (!enrollment) {
    res.status(404);
    throw new Error('Inscripción no encontrada.');
  }

  if (enrollment.studentId !== req.user.id) {
    res.status(403);
    throw new Error('No tienes permiso para actualizar este avance.');
  }

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson || lesson.courseId !== enrollment.courseId) {
    res.status(404);
    throw new Error('La lección no pertenece a este curso.');
  }

  // Crea o actualiza el registro de avance (upsert)
  await prisma.lessonProgress.upsert({
    where: {
      enrollmentId_lessonId: { enrollmentId, lessonId },
    },
    update: {
      completado,
      fechaCompletado: completado ? new Date() : null,
    },
    create: {
      enrollmentId,
      lessonId,
      completado,
      fechaCompletado: completado ? new Date() : null,
    },
  });

  // Recalcular porcentaje de avance
  const totalLecciones = await prisma.lesson.count({
    where: { courseId: enrollment.courseId },
  });
  const leccionesCompletadas = await prisma.lessonProgress.count({
    where: { enrollmentId, completado: true },
  });

  const porcentaje =
    totalLecciones > 0
      ? Math.round((leccionesCompletadas / totalLecciones) * 100)
      : 0;

  const enrollmentActualizado = await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: {
      porcentajeAvance: porcentaje,
      estado: porcentaje === 100 ? 'COMPLETADO' : 'ACTIVO',
      fechaCompletado: porcentaje === 100 ? new Date() : null,
    },
    include: { progresos: true },
  });

  res.json({ success: true, data: enrollmentActualizado });
});

module.exports = {
  createEnrollment,
  getEnrollments,
  getEnrollmentById,
  updateEnrollment,
  updateLessonProgress,
};
