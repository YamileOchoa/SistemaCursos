// Middleware para rutas no encontradas
const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Middleware centralizado de manejo de errores
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Errores conocidos de Prisma
  if (err.code === 'P2002') {
    statusCode = 409;
    message = `Ya existe un registro con ese valor único (${err.meta?.target?.join(
      ', '
    )}).`;
  }
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Registro no encontrado.';
  }
  if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Referencia inválida a un registro relacionado.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
