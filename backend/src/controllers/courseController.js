const asyncHandler = require('express-async-handler');
const prisma = require('../lib/prisma');

// @desc    Listar cursos (con filtros y búsqueda)
// @route   GET /api/courses
// @access  Público
const getCourses = asyncHandler(async (req, res) => {
  const { categoria, nivel, search, docenteId } = req.query;

  const where = { publicado: true };
  if (categoria) where.categoria = categoria;
  if (nivel) where.nivel = nivel.toUpperCase();
  if (docenteId) where.docenteId = docenteId;
  if (search) {
    where.OR = [
      { titulo: { contains: search, mode: 'insensitive' } },
      { descripcion: { contains: search, mode: 'insensitive' } },
    ];
  }

  const courses = await prisma.course.findMany({
    where,
    include: {
      docente: { select: { id: true, nombre: true, email: true } },
      _count: { select: { lecciones: true, inscripciones: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, count: courses.length, data: courses });
});

// @desc    Obtener un curso por ID (con lecciones)
// @route   GET /api/courses/:id
// @access  Público
const getCourseById = asyncHandler(async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
    include: {
      docente: { select: { id: true, nombre: true, email: true } },
      lecciones: { orderBy: { orden: 'asc' } },
      _count: { select: { inscripciones: true } },
    },
  });

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }

  res.json({ success: true, data: course });
});

// @desc    Crear curso
// @route   POST /api/courses
// @access  Privado/Docente,Administrador
const createCourse = asyncHandler(async (req, res) => {
  const { titulo, descripcion, categoria, imagen, nivel, precio } = req.body;

  const course = await prisma.course.create({
    data: {
      titulo,
      descripcion,
      categoria,
      imagen,
      nivel: nivel ? nivel.toUpperCase() : undefined,
      precio,
      docenteId: req.user.id,
    },
  });

  res.status(201).json({ success: true, data: course });
});

// @desc    Actualizar curso
// @route   PUT /api/courses/:id
// @access  Privado/Docente (dueño),Administrador
const updateCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
  });

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }

  // Un docente solo puede editar sus propios cursos; el admin puede editar todos
  if (
    req.user.rol.toLowerCase() === 'docente' &&
    course.docenteId !== req.user.id
  ) {
    res.status(403);
    throw new Error('No tienes permiso para editar este curso.');
  }

  const { titulo, descripcion, categoria, imagen, nivel, precio, publicado } =
    req.body;

  const updated = await prisma.course.update({
    where: { id: req.params.id },
    data: {
      ...(titulo && { titulo }),
      ...(descripcion && { descripcion }),
      ...(categoria && { categoria }),
      ...(imagen && { imagen }),
      ...(nivel && { nivel: nivel.toUpperCase() }),
      ...(precio !== undefined && { precio }),
      ...(typeof publicado === 'boolean' && { publicado }),
    },
  });

  res.json({ success: true, data: updated });
});

// @desc    Eliminar curso
// @route   DELETE /api/courses/:id
// @access  Privado/Docente (dueño),Administrador
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
  });

  if (!course) {
    res.status(404);
    throw new Error('Curso no encontrado.');
  }

  if (
    req.user.rol.toLowerCase() === 'docente' &&
    course.docenteId !== req.user.id
  ) {
    res.status(403);
    throw new Error('No tienes permiso para eliminar este curso.');
  }

  await prisma.course.delete({ where: { id: req.params.id } });

  res.json({ success: true, message: 'Curso eliminado correctamente.' });
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
