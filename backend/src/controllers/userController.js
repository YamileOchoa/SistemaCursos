const asyncHandler = require('express-async-handler');
const prisma = require('../lib/prisma');

// @desc    Listar todos los usuarios
// @route   GET /api/users
// @access  Privado/Administrador
const getUsers = asyncHandler(async (req, res) => {
  const { rol } = req.query;

  const users = await prisma.user.findMany({
    where: rol ? { rol: rol.toUpperCase() } : {},
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      activo: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, count: users.length, data: users });
});

// @desc    Obtener un usuario por ID
// @route   GET /api/users/:id
// @access  Privado/Administrador
const getUserById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      activo: true,
      createdAt: true,
    },
  });

  if (!user) {
    res.status(404);
    throw new Error('Usuario no encontrado.');
  }

  res.json({ success: true, data: user });
});

// @desc    Actualizar rol o estado de un usuario
// @route   PUT /api/users/:id
// @access  Privado/Administrador
const updateUser = asyncHandler(async (req, res) => {
  const { nombre, rol, activo } = req.body;

  const dataToUpdate = {};
  if (nombre) dataToUpdate.nombre = nombre;
  if (rol) dataToUpdate.rol = rol.toUpperCase();
  if (typeof activo === 'boolean') dataToUpdate.activo = activo;

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: dataToUpdate,
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      activo: true,
    },
  });

  res.json({ success: true, data: user });
});

// @desc    Eliminar un usuario
// @route   DELETE /api/users/:id
// @access  Privado/Administrador
const deleteUser = asyncHandler(async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Usuario eliminado correctamente.' });
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
