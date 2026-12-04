const { prisma } = require('../db/prisma');
const catalogCalendarRepo = require('../repositories/catalogCalendarRepo');
const bookingRepo = require('../repositories/bookingRepo');
const paymentRepo = require('../repositories/paymentRepo');
const crmRepo = require('../repositories/crmRepo');

async function healthCheck(client = prisma) {
  await client.$queryRaw`SELECT 1`;
  return { ok: true, database: 'postgresql' };
}

module.exports = {
  prisma,
  healthCheck,
  ...catalogCalendarRepo,
  ...bookingRepo,
  ...paymentRepo,
  ...crmRepo,
};
