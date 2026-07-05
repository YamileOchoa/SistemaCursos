// Middleware para restringir el acceso segun el rol del usuario
// Uso: authorize('administrador', 'docente')
const authorize = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('No autorizado.');
    }

    // Prisma guarda los roles en mayúsculas (ADMINISTRADOR, DOCENTE, ESTUDIANTE)
    const rolUsuario = req.user.rol.toLowerCase();
    const permitidos = rolesPermitidos.map((r) => r.toLowerCase());

    if (!permitidos.includes(rolUsuario)) {
      res.status(403);
      throw new Error(
        `Acceso denegado. El rol '${req.user.rol}' no tiene permiso para esta acción.`
      );
    }
    next();
  };
};

module.exports = { authorize };
