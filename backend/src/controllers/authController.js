const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const generateToken = require('../utils/generateToken');

// @desc    Registrar nuevo usuario
// @route   POST /api/auth/register
// @access  Público
const registerUser = asyncHandler(async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  const existe = await prisma.user.findUnique({ where: { email } });
  if (existe) {
    res.status(409);
    throw new Error('Ya existe un usuario registrado con ese email.');
  }

  // Por seguridad, solo se permite auto-registro como estudiante o docente.
  // El rol "administrador" solo se asigna manualmente en la base de datos o via seed.
  let rolFinal = 'ESTUDIANTE';
  if (rol && ['docente', 'estudiante'].includes(rol.toLowerCase())) {
    rolFinal = rol.toUpperCase();
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      nombre,
      email,
      password: hashedPassword,
      rol: rolFinal,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      token: generateToken(user.id),
    },
  });
});

// @desc    Iniciar sesión
// @route   POST /api/auth/login
// @access  Público
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.activo) {
    res.status(401);
    throw new Error('Credenciales inválidas.');
  }

  const passwordValido = await bcrypt.compare(password, user.password);
  if (!passwordValido) {
    res.status(401);
    throw new Error('Credenciales inválidas.');
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      token: generateToken(user.id),
    },
  });
});

// @desc    Obtener perfil del usuario autenticado
// @route   GET /api/auth/me
// @access  Privado
const getMe = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      avatar: true,
      activo: true,
      createdAt: true,
    },
  });

  res.json({ success: true, data: user });
});

// @desc    Actualizar perfil propio
// @route   PUT /api/auth/me
// @access  Privado
const updateMe = asyncHandler(async (req, res) => {
  const { nombre, avatar, password } = req.body;

  const dataToUpdate = {};
  if (nombre) dataToUpdate.nombre = nombre;
  if (avatar) dataToUpdate.avatar = avatar;
  if (password) {
    const salt = await bcrypt.genSalt(10);
    dataToUpdate.password = await bcrypt.hash(password, salt);
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: dataToUpdate,
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      avatar: true,
    },
  });

  res.json({ success: true, data: user });
});

module.exports = { registerUser, loginUser, getMe, updateMe };
