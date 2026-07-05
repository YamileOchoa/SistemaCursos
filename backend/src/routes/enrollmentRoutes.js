const express = require('express');
const { body } = require('express-validator');
const {
  createEnrollment,
  getEnrollments,
  getEnrollmentById,
  updateEnrollment,
  updateLessonProgress,
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getEnrollments)
  .post(
    authorize('estudiante'),
    [body('courseId').notEmpty().withMessage('El curso es obligatorio')],
    validate,
    createEnrollment
  );

router.route('/:id').get(getEnrollmentById).put(updateEnrollment);

router.post(
  '/:id/progress',
  authorize('estudiante'),
  [
    body('lessonId').notEmpty().withMessage('La lección es obligatoria'),
    body('completado')
      .isBoolean()
      .withMessage('El campo completado debe ser booleano'),
  ],
  validate,
  updateLessonProgress
);

module.exports = router;
