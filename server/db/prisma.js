const { PrismaClient } = require('@prisma/client');

const globalForPrisma = globalThis;

function createPrismaClient() {
  const isDev = process.env.NODE_ENV !== 'production';
  return new PrismaClient({
    log: isDev ? ['warn', 'error'] : ['error'],
  });
}

const prisma = globalForPrisma.__fusionPrisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__fusionPrisma = prisma;
}

async function disconnectPrisma() {
  if (globalForPrisma.__fusionPrisma) {
    await globalForPrisma.__fusionPrisma.$disconnect();
    globalForPrisma.__fusionPrisma = undefined;
  } else {
    await prisma.$disconnect();
  }
}

module.exports = {
  prisma,
  disconnectPrisma,
};
