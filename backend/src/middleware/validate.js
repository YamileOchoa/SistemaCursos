const { validationResult } = require('express-validator');

// Revisa los resultados de las validaciones de express-validator
// y responde con 400 si hay errores
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación',
      errores: errors.array().map((e) => ({
        campo: e.path,
        mensaje: e.msg,
      })),
    });
  }
  next();
};

module.exports = { validate };
