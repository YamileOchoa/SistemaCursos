require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  const salt = await bcrypt.genSalt(10);

  // ------------------------------------------
  // USUARIOS
  // ------------------------------------------
  const adminPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || 'Admin123!',
    salt
  );
  const docentePassword = await bcrypt.hash(
    process.env.DOCENTE_PASSWORD || 'Docente123!',
    salt
  );
  const estudiantePassword = await bcrypt.hash(
    process.env.ESTUDIANTE_PASSWORD || 'Estudiante123!',
    salt
  );

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@lms.com' },
    update: {},
    create: {
      nombre: 'Administrador del Sistema',
      email: process.env.ADMIN_EMAIL || 'admin@lms.com',
      password: adminPassword,
      rol: 'ADMINISTRADOR',
    },
  });

  const docente = await prisma.user.upsert({
    where: { email: process.env.DOCENTE_EMAIL || 'docente@lms.com' },
    update: {},
    create: {
      nombre: 'Juan Pérez (Docente)',
      email: process.env.DOCENTE_EMAIL || 'docente@lms.com',
      password: docentePassword,
      rol: 'DOCENTE',
    },
  });

  const estudiante = await prisma.user.upsert({
    where: { email: process.env.ESTUDIANTE_EMAIL || 'estudiante@lms.com' },
    update: {},
    create: {
      nombre: 'María López (Estudiante)',
      email: process.env.ESTUDIANTE_EMAIL || 'estudiante@lms.com',
      password: estudiantePassword,
      rol: 'ESTUDIANTE',
    },
  });

  console.log('✅ Usuarios creados/actualizados');

  // ------------------------------------------
  // CURSO DE EJEMPLO
  // ------------------------------------------
  const cursoExistente = await prisma.course.findFirst({
    where: { titulo: 'Introducción a Node.js', docenteId: docente.id },
  });

  const curso =
    cursoExistente ||
    (await prisma.course.create({
      data: {
        titulo: 'Introducción a Node.js',
        descripcion:
          'Aprende los fundamentos de Node.js, Express y APIs REST desde cero.',
        categoria: 'Programación',
        nivel: 'BASICO',
        precio: 0,
        docenteId: docente.id,
        lecciones: {
          create: [
            {
              titulo: 'Bienvenida al curso',
              contenido: 'Introducción al curso y objetivos de aprendizaje.',
              orden: 1,
              duracionMin: 10,
            },
            {
              titulo: 'Instalando Node.js',
              contenido: 'Cómo instalar Node.js y configurar el entorno.',
              orden: 2,
              duracionMin: 15,
            },
            {
              titulo: 'Creando tu primer servidor con Express',
              contenido: 'Construcción de un servidor básico con Express.js.',
              orden: 3,
              duracionMin: 25,
            },
          ],
        },
      },
    }));

  console.log('✅ Curso de ejemplo creado');

  // ------------------------------------------
  // INSCRIPCIÓN DE EJEMPLO
  // ------------------------------------------
  await prisma.enrollment.upsert({
    where: {
      studentId_courseId: { studentId: estudiante.id, courseId: curso.id },
    },
    update: {},
    create: {
      studentId: estudiante.id,
      courseId: curso.id,
    },
  });

  console.log('✅ Inscripción de ejemplo creada');

  console.log('\n========================================');
  console.log('🎉 SEED COMPLETADO - Credenciales de acceso:');
  console.log('========================================');
  console.log(`👑 ADMIN      -> email: ${admin.email}  | password: ${process.env.ADMIN_PASSWORD || 'Admin123!'}`);
  console.log(`👨‍🏫 DOCENTE    -> email: ${docente.email} | password: ${process.env.DOCENTE_PASSWORD || 'Docente123!'}`);
  console.log(`🎓 ESTUDIANTE -> email: ${estudiante.email} | password: ${process.env.ESTUDIANTE_PASSWORD || 'Estudiante123!'}`);
  console.log('========================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
