const { serializeBookingPublic } = require('./serializers');

async function logPaymentAudit(prisma, { bookingId = null, orderId = null, paymentId = null, eventType, status, message = '' }) {
  try {
    await prisma.paymentAuditLog.create({
      data: {
        bookingId,
        orderId,
        paymentId,
        eventType,
        status,
        message,
      },
    });
  } catch {
    // Audit logging failure must not mask primary response
  }
}

async function verifyAndConfirmPayment(
  prisma,
  { bookingId, orderId, paymentId, signature, verifySigFn, fetchGatewayFn }
) {
  const paymentRecord = await prisma.payment.findFirst({
    where: { bookingId, orderId },
    orderBy: { id: 'desc' },
  });

  if (!paymentRecord) {
    return { statusCode: 404, body: { error: 'Payment order does not match this booking.' } };
  }

  if (paymentRecord.status === 'verified') {
    if (paymentRecord.paymentId === paymentId) {
      const existingBk = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { customer: true, artist: true, package: true, bookingServices: true },
      });
      return {
        statusCode: 200,
        body: {
          ok: true,
          verified: true,
          alreadyVerified: true,
          booking: serializeBookingPublic(existingBk),
          receiptCode: existingBk.receiptCode,
        },
      };
    }
    return {
      statusCode: 409,
      body: { error: 'Booking payment already verified under a different payment ID.' },
    };
  }

  if (!verifySigFn({ orderId, paymentId, signature })) {
    await logPaymentAudit(prisma, {
      bookingId,
      orderId,
      paymentId,
      eventType: 'verify.signature_failed',
      status: 'rejected',
      message: 'Invalid signature',
    });
    return { statusCode: 400, body: { error: 'Invalid payment signature' } };
  }

  let rzpPayment;
  try {
    rzpPayment = await fetchGatewayFn({
      paymentId,
      orderId,
      expectedAmountPaise: paymentRecord.amountInr * 100,
    });
  } catch {
    return { statusCode: 502, body: { error: 'Unable to verify payment with payment gateway.' } };
  }

  if (
    !rzpPayment ||
    rzpPayment.id !== paymentId ||
    rzpPayment.order_id !== orderId ||
    rzpPayment.currency !== 'INR' ||
    Number(rzpPayment.amount) !== Number(paymentRecord.amountInr) * 100 ||
    rzpPayment.status !== 'captured'
  ) {
    await logPaymentAudit(prisma, {
      bookingId,
      orderId,
      paymentId,
      eventType: 'verify.gateway_mismatch',
      status: 'rejected',
      message: `Rejected gateway status=${rzpPayment?.status || 'unknown'}`,
    });
    return {
      statusCode: 400,
      body: { error: 'Payment is not captured or does not match order amount/currency.' },
    };
  }

  const confirmedBooking = await prisma.$transaction(
    async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!booking) return { notFound: true };

      const otherVerified = await tx.payment.findFirst({
        where: {
          bookingId,
          status: 'verified',
          id: { not: paymentRecord.id },
        },
        select: { id: true },
      });
      if (otherVerified) {
        return { conflict: true };
      }

      const finalReceipt = booking.receiptCode.replace(/^HOLD-/, 'FUS-').replace(/^PEND-/, 'FUS-');

      await tx.payment.update({
        where: { id: paymentRecord.id },
        data: {
          status: 'verified',
          paymentId,
          verifiedAt: new Date(),
        },
      });

      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: 'confirmed',
          holdExpiresAt: null,
          receiptCode: finalReceipt,
        },
        include: { customer: true, artist: true, package: true, bookingServices: true },
      });

      await tx.paymentAuditLog.create({
        data: {
          bookingId,
          orderId,
          paymentId,
          eventType: 'verify.captured',
          status: 'confirmed',
          message: `Booking confirmed (${finalReceipt})`,
        },
      });

      return { booking: updated };
    },
    { isolationLevel: 'Serializable' }
  );

  if (confirmedBooking?.conflict) {
    return {
      statusCode: 409,
      body: { error: 'Booking payment already verified under a different payment order.' },
    };
  }

  if (!confirmedBooking || confirmedBooking.notFound || !confirmedBooking.booking) {
    return { statusCode: 404, body: { error: 'Booking not found' } };
  }

  const finalBooking = confirmedBooking.booking;

  return {
    statusCode: 200,
    whatsappContext: {
      phone: finalBooking.customer?.normalizedPhone || '',
      customerName: finalBooking.customer?.fullName || '',
      eventDate: finalBooking.eventDate.toISOString().slice(0, 10),
      packageName: finalBooking.package?.name || 'Bridal Booking',
      receiptCode: finalBooking.receiptCode,
    },
    body: {
      ok: true,
      verified: true,
      booking: serializeBookingPublic(finalBooking),
      receiptCode: finalBooking.receiptCode,
    },
  };
}

async function processRazorpayWebhook(
  prisma,
  { eventId, eventType, orderId, paymentId, amountPaise, currency, failureReason }
) {
  return prisma.$transaction(
    async (tx) => {
      const existingEvent = await tx.webhookEvent.findUnique({
        where: { eventId },
      });
      if (existingEvent) {
        return { duplicate: true, eventId };
      }

      const paymentRecord = orderId
        ? await tx.payment.findUnique({ where: { orderId } })
        : null;

      await tx.webhookEvent.create({
        data: {
          eventId,
          provider: 'razorpay',
          eventType,
          orderId: orderId || null,
          paymentId: paymentId || null,
          paymentRecordId: paymentRecord ? paymentRecord.id : null,
        },
      });

      if (!paymentRecord) {
        return { duplicate: false, ignored: true, reason: 'order_not_found' };
      }

      if (eventType === 'payment.captured' || eventType === 'order.paid') {
        if (
          currency === 'INR' &&
          Number(amountPaise) === Number(paymentRecord.amountInr) * 100 &&
          paymentRecord.status !== 'verified'
        ) {
          const booking = await tx.booking.findUnique({ where: { id: paymentRecord.bookingId } });
          if (booking) {
            const finalReceipt = booking.receiptCode.replace(/^HOLD-/, 'FUS-').replace(/^PEND-/, 'FUS-');
            await tx.payment.update({
              where: { id: paymentRecord.id },
              data: { status: 'verified', paymentId, verifiedAt: new Date() },
            });
            await tx.booking.update({
              where: { id: booking.id },
              data: { status: 'confirmed', holdExpiresAt: null, receiptCode: finalReceipt },
            });
            await tx.paymentAuditLog.create({
              data: {
                bookingId: booking.id,
                orderId,
                paymentId,
                eventType: `webhook.${eventType}`,
                status: 'confirmed',
                message: `Confirmed via webhook (${finalReceipt})`,
              },
            });
          }
        }
      } else if (eventType === 'payment.failed' && paymentRecord.status !== 'verified') {
        await tx.payment.update({
          where: { id: paymentRecord.id },
          data: { status: 'failed', failureReason: failureReason || 'payment_failed' },
        });
        await tx.paymentAuditLog.create({
          data: {
            bookingId: paymentRecord.bookingId,
            orderId,
            paymentId,
            eventType: 'webhook.payment.failed',
            status: 'failed',
            message: failureReason || 'payment_failed',
          },
        });
      }

      return { duplicate: false, processed: true, eventType };
    },
    { isolationLevel: 'Serializable' }
  );
}

module.exports = {
  logPaymentAudit,
  verifyAndConfirmPayment,
  processRazorpayWebhook,
};
