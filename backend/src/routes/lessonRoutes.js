const express = require('express');
const { body } = require('express-validator');
const {
  getLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
} = require('../controllers/lessonController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { validate } = require('../middleware/validate');

// mergeParams permite acceder a :courseId definido en el router padre (courseRoutes)
const router = express.Router({ mergeParams: true });

router
  .route('/')
  .get(getLessons)
  .post(
    protect,
    authorize('docente', 'administrador'),
    [
      body('titulo').trim().notEmpty().withMessage('El título es obligatorio'),
      body('contenido').trim().notEmpty().withMessage('El contenido es obligatorio'),
    ],
    validate,
    createLesson
  );

router
  .route('/:id')
  .get(getLessonById)
  .put(protect, authorize('docente', 'administrador'), updateLesson)
  .delete(protect, authorize('docente', 'administrador'), deleteLesson);

module.exports = router;
