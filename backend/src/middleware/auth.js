const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const prisma = require('../lib/prisma');

// Protege rutas: verifica el token JWT y adjunta el usuario a req.user
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          nombre: true,
          email: true,
          rol: true,
          activo: true,
        },
      });

      if (!user || !user.activo) {
        res.status(401);
        throw new Error('No autorizado. Usuario no encontrado o inactivo.');
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(401);
      throw new Error('No autorizado. Token inválido o expirado.');
    }
  } else {
    res.status(401);
    throw new Error('No autorizado. No se proporcionó token.');
  }
});

module.exports = { protect };
