const { z } = require('zod');

const PACKAGE_CATALOG = {
  'Mini Jain Signature': { price: 45000, advance: 15000 },
  'Airbrush Bridal': { price: 35000, advance: 10000 },
  'HD Bridal': { price: 25000, advance: 10000 },
  'Studio Team Bridal': { price: 20000, advance: 8000 },
  Engagement: { price: 15000, advance: 5000 },
  'Party Makeup': { price: 5000, advance: 1500 },
  'Groom Package': { price: 8000, advance: 2500 },
};

// Exact parity with src/data/salonData.js SERVICES_DATA
const SERVICE_CATALOG = {
  haircut: { name: 'Signature Haircut & Blowdry', price: 499 },
  hairspa: { name: 'Moroccan Keratin Hair Spa', price: 999 },
  haircolor: { name: 'Global Gloss / Root Touch-up', price: 2499 },
  facial: { name: 'Hydra-Glow Bridal Facial', price: 1499 },
  cleanup: { name: 'De-Tan & Diamond Clean-up', price: 799 },
  dtan: { name: 'Full Body Polish & Radiance', price: 2199 },
  'party-mu': { name: 'HD Party Makeup + Draping', price: 5000 },
  'engage-mu': { name: 'Engagement Shimmer Glam', price: 15000 },
  'hd-bridal-mu': { name: 'HD Royal Bridal Makeup', price: 25000 },
  beard: { name: 'Royal Beard Sculpt & Steam', price: 299 },
  'groom-glow': { name: 'Groom Charcoal Facial + Hair', price: 1799 },
  'groom-pkg': { name: 'Complete Groom HD Package', price: 8000 },
};

const CITY_TRAVEL_CATALOG = {
  Ajmer: 0,
  Kishangarh: 1500,
  Pushkar: 1500,
  Jaipur: 3500,
  Udaipur: 5000,
};

const UPSELL_CATALOG = {
  'Pre-Bridal Hydra Facial': 1499,
  'Saree / Dupatta Draping Artist': 1200,
};

const TOKEN_ADVANCE_INR = 199;

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

function safeText(min, max, label = 'Field') {
  return z
    .string()
    .trim()
    .min(min)
    .max(max)
    .refine((val) => !/[<>]/.test(val), `${label} cannot contain HTML tags or < > characters.`);
}

const loginSchema = z
  .object({
    pin: z.string().min(4).max(64),
    mfaCode: z.string().trim().regex(/^\d{6}$/).optional(),
  })
  .strict();

const createBookingSchema = z
  .object({
    customer_name: safeText(2, 100, 'Customer name'),
    phone: z.string().trim().min(7).max(24),
    city: safeText(2, 60, 'City'),
    event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid event_date format (YYYY-MM-DD)'),
    package_name: safeText(2, 100, 'Package name'),
    service_ids: z.array(z.string().trim().min(1).max(40)).min(1).max(20).optional(),
    makeup_type: safeText(1, 300, 'Makeup type').optional().default('HD'),
    lehenga_colour: safeText(1, 60, 'Lehenga colour').optional().default('Red'),
    jewellery: safeText(1, 60, 'Jewellery').optional().default('Kundan'),
    artist_name: safeText(2, 80, 'Artist name').optional().default('Riya Sen'),
    shift: z.enum(['Morning', 'Evening']).optional().default('Morning'),
    mode: z.enum(['pay', 'hold', 'token']).optional().default('pay'),
  })
  .strict();

const rescheduleSchema = z
  .object({
    new_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid new_date format (YYYY-MM-DD)'),
  })
  .strict();

const upsellSchema = z
  .object({
    item_name: z.string().trim().min(2).max(100),
  })
  .strict();

const waitlistSchema = z
  .object({
    date_str: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    bride_name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(24),
    package_name: z.string().trim().min(2).max(100),
  })
  .strict();

const prepFormSchema = z
  .object({
    lehenga_colour: safeText(1, 100, 'Lehenga colour'),
    blouse_note: safeText(0, 200, 'Blouse note').optional().default(''),
    jewellery: safeText(1, 120, 'Jewellery'),
    lens_needed: safeText(0, 100, 'Lens preference').optional().default(''),
    extension_needed: safeText(0, 100, 'Extension preference').optional().default(''),
  })
  .strict();

const reviewSchema = z
  .object({
    bride_name: safeText(2, 80, 'Name'),
    city: safeText(1, 60, 'City').optional().default('Ajmer'),
    look_type: safeText(1, 80, 'Look type').optional().default('Bridal Look'),
    rating: z.number().int().min(1).max(5),
    comment: safeText(4, 500, 'Review comment'),
  })
  .strict();

const leadSchema = z
  .object({
    name: safeText(2, 100, 'Name'),
    phone: z.string().trim().min(7).max(24),
    source: safeText(2, 40, 'Source').optional().default('Website'),
    city: safeText(1, 60, 'City').optional().default('Ajmer'),
    event_date: z.string().trim().max(30).optional().default(''),
    makeup_type: safeText(1, 80, 'Makeup type').optional().default('HD Bridal'),
    status: safeText(1, 40, 'Status').optional().default('New'),
    notes: safeText(0, 400, 'Notes').optional().default(''),
  })
  .strict();

const campaignToggleSchema = z
  .object({
    enabled: z.boolean(),
  })
  .strict();

const artistLeaveSchema = z
  .object({
    date_str: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date_str format (YYYY-MM-DD)'),
  })
  .strict();

const journeyToggleSchema = z
  .object({
    completed: z.boolean(),
  })
  .strict();

const verifyPaymentSchema = z
  .object({
    booking_id: z.number().int().positive(),
    orderId: z.string().min(3).max(100),
    paymentId: z.string().min(3).max(100),
    signature: z.string().max(200).optional(),
  })
  .strict();

const uploadImageSchema = z
  .object({
    slot: z.enum(['logo.jpg', 'bride-red.jpg', 'bride-pastel.jpg', 'engagement.jpg', 'groom.jpg', 'nails.jpg']),
    dataUrl: z.string().min(30),
  })
  .strict();

function validateImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  return isJpeg || isPng || isWebp;
}

module.exports = {
  PACKAGE_CATALOG,
  SERVICE_CATALOG,
  CITY_TRAVEL_CATALOG,
  UPSELL_CATALOG,
  TOKEN_ADVANCE_INR,
  idParamSchema,
  loginSchema,
  createBookingSchema,
  rescheduleSchema,
  upsellSchema,
  waitlistSchema,
  prepFormSchema,
  reviewSchema,
  leadSchema,
  campaignToggleSchema,
  artistLeaveSchema,
  journeyToggleSchema,
  verifyPaymentSchema,
  uploadImageSchema,
  validateImageMagicBytes,
};
