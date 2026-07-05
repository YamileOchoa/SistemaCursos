const { PrismaClient } = require('@prisma/client');

// Patrón singleton: evita crear múltiples instancias de PrismaClient
// en entornos de desarrollo con recarga en caliente (nodemon)
let prisma;

if (!global.__prisma) {
  global.__prisma = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error']
        : ['error'],
  });
}
prisma = global.__prisma;

module.exports = prisma;
