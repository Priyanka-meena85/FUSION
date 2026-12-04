/**
 * Safe database adapter / feature flag selector.
 * Keeps SQLite as the active default runtime until PostgreSQL is provisioned,
 * migrated, reconciled, and explicitly enabled via DATABASE_PROVIDER=prisma.
 */

function getDatabaseDriver() {
  const raw = String(process.env.DATABASE_PROVIDER || process.env.DB_DRIVER || 'sqlite')
    .trim()
    .toLowerCase();
  if (raw === 'prisma' || raw === 'postgresql' || raw === 'postgres') return 'prisma';
  return 'sqlite';
}

function isPrismaEnabled() {
  return getDatabaseDriver() === 'prisma';
}

function assertDatabaseAdapterReady() {
  const driver = getDatabaseDriver();
  if (driver === 'prisma') {
    const url = String(process.env.DATABASE_URL || '').trim();
    if (!url || url.includes('placeholder') || url.includes('replace-with-password')) {
      throw new Error(
        'DATABASE_PROVIDER=prisma requires a valid PostgreSQL DATABASE_URL. Refusing to start Prisma runtime without a verified database connection.'
      );
    }
    const { disconnectPrisma } = require('./prisma');
    return {
      driver: 'prisma',
      prismaBackend: require('../services/prismaBackend'),
      disconnect: disconnectPrisma,
    };
  }
  return {
    driver: 'sqlite',
    sqliteDb: require('../db'),
    disconnect: async () => {},
  };
}

module.exports = {
  getDatabaseDriver,
  isPrismaEnabled,
  assertDatabaseAdapterReady,
};
