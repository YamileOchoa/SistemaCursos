const express = require('express');
const { body } = require('express-validator');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { validate } = require('../middleware/validate');
const lessonRoutes = require('./lessonRoutes');

const router = express.Router();

// Rutas anidadas: /api/courses/:courseId/lessons
router.use('/:courseId/lessons', lessonRoutes);

router
  .route('/')
  .get(getCourses)
  .post(
    protect,
    authorize('docente', 'administrador'),
    [
      body('titulo').trim().notEmpty().withMessage('El título es obligatorio'),
      body('descripcion')
        .trim()
        .notEmpty()
        .withMessage('La descripción es obligatoria'),
    ],
    validate,
    createCourse
  );

router
  .route('/:id')
  .get(getCourseById)
  .put(protect, authorize('docente', 'administrador'), updateCourse)
  .delete(protect, authorize('docente', 'administrador'), deleteCourse);

module.exports = router;
