const asyncHandler = require('express-async-handler');
const prisma = require('../lib/prisma');

// Verifica si el usuario puede modificar el curso (dueño o admin)
const puedeModificarCurso = async (courseId, user) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return { course: null, permitido: false };

  const permitido =
    user.rol.toLowerCase() === 'administrador' ||
    (user.rol.toLowerCase() === 'docente' && course.docenteId === user.id);

  return { course, permitido };
};

// @desc    Listar lecciones de un curso
// @route   GET /api/courses/:courseId/lessons
// @access  Público
const getLessons = asyncHandler(async (req, res) => {
  const lessons = await prisma.lesson.findMany({
    where: { courseId: req.params.courseId },
    orderBy: { orden: 'asc' },
  });

  res.json({ success: true, count: lessons.length, data: lessons });
});

// @desc    Obtener una lección específica
// @route   GET /api/courses/:courseId/lessons/:id
// @access  Público
const getLessonById = asyncHandler(async (req, res) => {
  const lesson = await prisma.lesson.findUnique({
    where: { id: req.params.id },
  });

  if (!lesson || lesson.courseId !== req.params.courseId) {
    res.status(404);
    throw new Error('Lección no encontrada.');
  }

  res.json({ success: true, data: lesson });
});

// @desc    Crear lección dentro de un curso
// @route   POST /api/courses/:courseId/lessons
// @access  Privado/Docente (dueño),Administrador
const createLesson = asyncHandler(async (req, res) => {
  const { course, permitido } = await puedeModificarCurso(
    req.params.courseId,
    req.user
  );

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }
  if (!permitido) {
    res.status(403);
    throw new Error('No tienes permiso para agregar contenido a este curso.');
  }

  const { titulo, contenido, videoUrl, orden, duracionMin } = req.body;

  const lesson = await prisma.lesson.create({
    data: {
      titulo,
      contenido,
      videoUrl,
      orden,
      duracionMin,
      courseId: req.params.courseId,
    },
  });

  res.status(201).json({ success: true, data: lesson });
});

// @desc    Actualizar lección
// @route   PUT /api/courses/:courseId/lessons/:id
// @access  Privado/Docente (dueño),Administrador
const updateLesson = asyncHandler(async (req, res) => {
  const { course, permitido } = await puedeModificarCurso(
    req.params.courseId,
    req.user
  );

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }
  if (!permitido) {
    res.status(403);
    throw new Error('No tienes permiso para editar este contenido.');
  }

  const { titulo, contenido, videoUrl, orden, duracionMin } = req.body;

  const lesson = await prisma.lesson.update({
    where: { id: req.params.id },
    data: {
      ...(titulo && { titulo }),
      ...(contenido && { contenido }),
      ...(videoUrl !== undefined && { videoUrl }),
      ...(orden !== undefined && { orden }),
      ...(duracionMin !== undefined && { duracionMin }),
    },
  });

  res.json({ success: true, data: lesson });
});

// @desc    Eliminar lección
// @route   DELETE /api/courses/:courseId/lessons/:id
// @access  Privado/Docente (dueño),Administrador
const deleteLesson = asyncHandler(async (req, res) => {
  const { course, permitido } = await puedeModificarCurso(
    req.params.courseId,
    req.user
  );

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }
  if (!permitido) {
    res.status(403);
    throw new Error('No tienes permiso para eliminar este contenido.');
  }

  await prisma.lesson.delete({ where: { id: req.params.id } });

  res.json({ success: true, message: 'Lección eliminada correctamente.' });
});

module.exports = {
  getLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
};
