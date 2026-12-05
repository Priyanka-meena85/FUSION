import { PACKAGES } from '../data/salonData';

export const CITY_TRAVEL = [
  { city: 'Ajmer', charge: 0 },
  { city: 'Kishangarh', charge: 1500 },
  { city: 'Pushkar', charge: 1500 },
  { city: 'Jaipur', charge: 3500 },
  { city: 'Udaipur', charge: 5000 },
];

export const LANGS = ['English', 'Hindi', 'Marwari'];

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5,
  jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

const pad = (n) => String(n).padStart(2, '0');
const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function validIso(y, m, d) {
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** Resolve a month/day without a year to the next occurrence on/after today. */
function nextOccurrence(m, d, today) {
  let y = today.getFullYear();
  const cand = new Date(y, m - 1, d);
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (cand < t0) y += 1;
  return validIso(y, m, d) ? `${y}-${pad(m)}-${pad(d)}` : null;
}

export function parseDate(text, today = new Date()) {
  const s = String(text || '').toLowerCase();
  let m;
  if ((m = s.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/))) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return validIso(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
  }
  if ((m = s.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2}|\d{2})\b/))) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return validIso(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
  }
  if ((m = s.match(/\b(\d{1,2})[/.-](\d{1,2})\b/))) {
    return nextOccurrence(Number(m[2]), Number(m[1]), today);
  }
  const monthWords = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
  if ((m = s.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s*)?(${monthWords})\\b(?:\\s*,?\\s*(20\\d{2}))?`)))) {
    const d = Number(m[1]);
    const mo = MONTHS[m[2]];
    if (m[3]) return validIso(Number(m[3]), mo, d) ? `${m[3]}-${pad(mo)}-${pad(d)}` : null;
    return nextOccurrence(mo, d, today);
  }
  if ((m = s.match(new RegExp(`\\b(${monthWords})\\s*(\\d{1,2})(?:st|nd|rd|th)?\\b(?:\\s*,?\\s*(20\\d{2}))?`)))) {
    const mo = MONTHS[m[1]];
    const d = Number(m[2]);
    if (m[3]) return validIso(Number(m[3]), mo, d) ? `${m[3]}-${pad(mo)}-${pad(d)}` : null;
    return nextOccurrence(mo, d, today);
  }
  return null;
}

export function parseCity(text) {
  const s = String(text || '').toLowerCase();
  return CITY_TRAVEL.find((c) => s.includes(c.city.toLowerCase())) || null;
}

export function parsePackage(text) {
  const s = String(text || '').toLowerCase();
  const find = (id) => PACKAGES.find((p) => p.id === id);
  if (/airbrush/.test(s)) return find('airbrush-bridal');
  if (/\bhd\b/.test(s)) return find('hd-bridal');
  if (/engagement|sagai|cocktail/.test(s)) return find('engagement');
  if (/party/.test(s)) return find('party-makeup');
  if (/groom|dulha/.test(s)) return find('groom-package');
  if (/mini|jain|signature|founder/.test(s)) return find('mini-signature');
  if (/studio/.test(s)) return find('studio-bridal');
  return null;
}

export function parsePhone(text) {
  const digits = String(text || '').replace(/\D/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}

export function detectIntent(text) {
  const s = String(text || '').toLowerCase();
  if (/\b(artist|human|call ?me|callback|call back|talk|consult|baat|representative|owner)\b/.test(s)) return 'handover';
  if (/(difference|vs\b|versus|compare|farak|antar)/.test(s)) return 'compare';
  if (/(pdf|price ?list|brochure|catalog|packages?\b|rate ?card)/.test(s)) return 'pricelist';
  if (/(lock|reserve|advance|hold|pay\b|book(ing)?\b)/.test(s)) return 'lock';
  if (/(price|cost|rate|charge|how much|kitna|kitne|kimat|paisa|fees?)/.test(s)) return 'price';
  if (/(available|availability|free|khali|date)/.test(s)) return 'availability';
  if (/^(hi|hello|hey|namaste|namaskar|khamma|ram ram)\b/.test(s)) return 'greet';
  if (/(thank|shukriya|dhanyavad|dhanyawad)/.test(s)) return 'thanks';
  return 'unknown';
}

const T = {
  English: {
    greet: 'Hi! Please share your event date, city, and preferred makeup finish (HD / Airbrush / Engagement).',
    ask: 'Tell me your event date (e.g. "12 Feb"), city, and the look you want — I will check live availability and the exact price.',
    price: (p, c) => `${p.name} is ${inr(p.price)}${c ? ` + ${inr(c.charge)} ${c.city} travel = ${inr(p.price + c.charge)}` : ' (travel extra outside Ajmer)'}. Advance to lock: ${inr(p.advance)}.`,
    priceAll: `Our bridal packages: ${PACKAGES.filter((p) => /bridal|signature/i.test(p.name)).map((p) => `${p.name} ${inr(p.price)}`).join(' · ')}. Tell me your city for exact travel charges.`,
    avail: (d, st) => ({
      available: `${d} is available.`,
      hold: `${d} is currently on a 48-hour hold by another bride — it may free up. Tap that date in the calendar above to join the waitlist.`,
      locked: `Sorry, ${d} is already booked. Please share another date, or tap it in the calendar above to join the waitlist.`,
    }[st] || `${d} is not open for booking right now.`),
    pastDate: 'That date has already passed. Please share an upcoming date.',
    farDate: 'I can check dates up to Nov 2027. Please share a date within that range.',
    noLive: 'I could not reach the live calendar right now. Please check the calendar above, or tap "Talk to Artist".',
    compare: `Airbrush (${inr(PACKAGES.find((p) => p.id === 'airbrush-bridal').price)}) is a featherlight, silicone-free finish that lasts 16+ hours. HD (${inr(PACKAGES.find((p) => p.id === 'hd-bridal').price)}) gives full camera-ready coverage and is our most booked look.`,
    lock: 'To lock your date: choose it in the calendar above, then tap "Pay Advance" (UPI) or "Start 48-Hr Hold" — the hold is free.',
    askName: 'Sure! May I have your name?',
    askPhone: (n) => `Thanks ${n}! Please share your 10-digit WhatsApp number so our artist can call you.`,
    badPhone: 'That does not look like a valid 10-digit Indian mobile number. Please try again.',
    badName: 'Please share your name (at least 2 letters).',
    saved: 'Done! Your request is saved. Our artist will call you within 30 minutes during salon hours.',
    saveFail: 'Sorry, I could not save your request just now. Please WhatsApp us using the button on this page.',
    thanks: 'You are welcome! Anything else?',
    unknown: 'I did not fully get that. Share your event date, city and look — or tap "Talk to Artist" and a human will call you.',
    pricelistReady: 'Here is our price list. You can download it below.',
  },
  Hindi: {
    greet: 'Namaste! Apni shaadi ki date, city aur finish (HD / Airbrush) bataiye.',
    ask: 'Apni date (jaise "12 Feb"), city aur look bataiye — main availability aur sahi price check karungi.',
    price: (p, c) => `${p.name} ${inr(p.price)} hai${c ? ` + ${c.city} travel ${inr(c.charge)} = ${inr(p.price + c.charge)}` : ' (Ajmer ke bahar travel alag)'}. Date lock karne ka advance: ${inr(p.advance)}.`,
    priceAll: `Hamare bridal packages: ${PACKAGES.filter((p) => /bridal|signature/i.test(p.name)).map((p) => `${p.name} ${inr(p.price)}`).join(' · ')}. Exact travel charge ke liye city bataiye.`,
    avail: (d, st) => ({
      available: `${d} available hai.`,
      hold: `${d} par abhi kisi aur dulhan ka 48-ghante ka hold hai. Upar calendar me us date par tap karke waitlist join kijiye.`,
      locked: `Maaf kijiye, ${d} pehle se book hai. Koi aur date bataiye ya calendar me tap karke waitlist join kijiye.`,
    }[st] || `${d} abhi booking ke liye open nahi hai.`),
    pastDate: 'Ye date nikal chuki hai. Aane wali date bataiye.',
    farDate: 'Main Nov 2027 tak ki dates check kar sakti hoon.',
    noLive: 'Abhi live calendar nahi mil raha. Upar calendar dekhiye ya "Talk to Artist" dabaiye.',
    compare: `Airbrush (${inr(35000)}) halka, silicone-free finish hai jo 16+ ghante chalta hai. HD (${inr(25000)}) full coverage deta hai aur sabse zyada book hota hai.`,
    lock: 'Date lock karne ke liye upar calendar me date chuniye, phir "Pay Advance" (UPI) ya free "Start 48-Hr Hold" dabaiye.',
    askName: 'Zaroor! Aapka naam kya hai?',
    askPhone: (n) => `Shukriya ${n}! Apna 10 digit WhatsApp number bataiye taaki artist call kar sake.`,
    badPhone: 'Ye sahi 10 digit mobile number nahi lag raha. Dobara bataiye.',
    badName: 'Kripya apna naam bataiye (kam se kam 2 akshar).',
    saved: 'Ho gaya! Aapki request save ho gayi. Artist 30 minute me call karegi.',
    saveFail: 'Maaf kijiye, request save nahi ho payi. Kripya page ke WhatsApp button se sampark kijiye.',
    thanks: 'Aapka swagat hai! Aur kuch?',
    unknown: 'Samajh nahi aaya. Date, city aur look bataiye — ya "Talk to Artist" dabaiye.',
    pricelistReady: 'Ye rahi hamari price list. Neeche se download kar sakte hain.',
  },
  Marwari: {
    greet: 'Khamma Ghani! Thari shaadi ri date, city ar finish (HD / Airbrush) batao sa.',
    ask: 'Thari date (jaise "12 Feb"), city ar look batao — main availability ar sahi price dekh laiyu.',
    price: (p, c) => `${p.name} ${inr(p.price)} ro hai${c ? ` + ${c.city} travel ${inr(c.charge)} = ${inr(p.price + c.charge)}` : ' (Ajmer su bahar travel alag)'}. Date lock karan ro advance: ${inr(p.advance)}.`,
    priceAll: `Mhara bridal packages: ${PACKAGES.filter((p) => /bridal|signature/i.test(p.name)).map((p) => `${p.name} ${inr(p.price)}`).join(' · ')}. Travel charge ke vaste city batao.`,
    avail: (d, st) => ({
      available: `${d} khali hai.`,
      hold: `${d} par abhi bija dulhan ro 48-ghante ro hold hai. Upar calendar me wo date tap karke waitlist me judo.`,
      locked: `Maaf karjo, ${d} pehla su book hai. Bijo din batao.`,
    }[st] || `${d} abhi booking ke vaste open koni.`),
    pastDate: 'Wo date nikal gayi. Aavan vali date batao.',
    farDate: 'Nov 2027 tak ri dates dekh sakun.',
    noLive: 'Abhi live calendar koni mil rayo. Upar calendar dekho ya "Talk to Artist" dabao.',
    compare: `Airbrush (${inr(35000)}) halko finish hai jo 16+ ghante chale. HD (${inr(25000)}) full coverage dey ar sabse zyada book hove.`,
    lock: 'Date lock karan vaste upar calendar su date chuno, phir "Pay Advance" (UPI) ya free "Start 48-Hr Hold" dabao.',
    askName: 'Zaroor! Thaaro naam kai hai?',
    askPhone: (n) => `Shukriya ${n}! Thaaro 10 digit WhatsApp number batao jisu artist call kare.`,
    badPhone: 'Ye sahi 10 digit number koni lagyo. Fer batao.',
    badName: 'Apno naam batao (kam su kam 2 akshar).',
    saved: 'Ho gayo! Thari request save ho gayi. Artist 30 minute me call karegi.',
    saveFail: 'Maaf karjo, request save koni hui. Page ra WhatsApp button su baat karo.',
    thanks: 'Swagat hai! Aur kai?',
    unknown: 'Samajh koni aayo. Date, city ar look batao — ya "Talk to Artist" dabao.',
    pricelistReady: 'Ye rahi mhari price list. Neeche su download karo.',
  },
};

export const t = (lang) => T[lang] || T.English;

export function initialMessages(lang) {
  return [{ id: 1, sender: 'bot', text: t(lang).greet }];
}

export function formatLongDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function buildPriceListText() {
  const lines = ['ZOVI ATELIER — BRIDAL & UNISEX, AJMER', 'Price list', ''];
  for (const p of PACKAGES) {
    lines.push(`${p.name} (${p.duration}) — ${inr(p.price)}  |  Advance ${inr(p.advance)}`);
  }
  lines.push('', 'Outstation travel charges:');
  for (const c of CITY_TRAVEL) lines.push(`${c.city}: ${c.charge === 0 ? 'No travel charge' : inr(c.charge)}`);
  lines.push('', 'Book online: /book  |  48-hour free hold available');
  return lines.join('\n');
}

/**
 * Core conversation step. `ctx` holds remembered details and lead-capture state.
 * `deps.getDateStatus(iso)` resolves to 'available' | 'hold' | 'locked' or throws.
 * Returns { ctx, replies: [{text, action?}], saveLead?: {...} }.
 */
export async function respond(input, ctx, lang, deps) {
  const tx = t(lang);
  const text = String(input || '').trim();
  const next = { ...ctx, draft: { ...ctx.draft } };

  // --- Lead capture state machine -----------------------------------------
  if (ctx.mode === 'ask_name') {
    const name = text.replace(/[^\p{L}\s.'-]/gu, '').trim();
    if (name.length < 2) return { ctx: next, replies: [{ text: tx.badName }] };
    next.draft.name = name;
    next.mode = 'ask_phone';
    return { ctx: next, replies: [{ text: tx.askPhone(name) }] };
  }
  if (ctx.mode === 'ask_phone') {
    const phone = parsePhone(text);
    if (!phone) return { ctx: next, replies: [{ text: tx.badPhone }] };
    next.mode = 'idle';
    const d = next.draft;
    return {
      ctx: next,
      replies: [],
      saveLead: {
        name: d.name,
        phone,
        source: 'Website Bot',
        city: next.city?.city || 'Ajmer',
        event_date: next.date || '',
        makeup_type: next.pkg?.name || 'Custom Consult',
        status: 'Human Handover',
        notes: `Bot handover — callback requested. ${next.date ? `Date: ${next.date}. ` : ''}${next.pkg ? `Interested in: ${next.pkg.name}.` : ''}`.trim(),
      },
    };
  }

  // --- Free-text understanding ------------------------------------------
  const date = parseDate(text);
  const city = parseCity(text);
  const pkg = parsePackage(text);
  if (date) next.date = date;
  if (city) next.city = city;
  if (pkg) next.pkg = pkg;
  const intent = detectIntent(text);

  if (intent === 'handover') {
    next.mode = 'ask_name';
    return { ctx: next, replies: [{ text: tx.askName }] };
  }
  if (intent === 'pricelist') {
    return { ctx: next, replies: [{ text: tx.pricelistReady, action: 'pricelist' }] };
  }
  if (intent === 'compare') return { ctx: next, replies: [{ text: tx.compare }] };
  if (intent === 'lock' && !date) return { ctx: next, replies: [{ text: tx.lock, action: 'book' }] };
  if (intent === 'greet' && !date && !city && !pkg) return { ctx: next, replies: [{ text: tx.greet }] };
  if (intent === 'thanks') return { ctx: next, replies: [{ text: tx.thanks }] };

  const replies = [];

  if (date) {
    const today = new Date();
    const t0 = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    if (date < t0) {
      replies.push({ text: tx.pastDate });
      delete next.date;
    } else if (date > '2027-11-30') {
      replies.push({ text: tx.farDate });
      delete next.date;
    } else {
      try {
        const status = await deps.getDateStatus(date);
        replies.push({ text: tx.avail(formatLongDate(date), status), action: status === 'available' ? 'book' : undefined });
      } catch {
        replies.push({ text: tx.noLive });
      }
    }
  }

  const wantsPrice = intent === 'price' || intent === 'availability' || intent === 'lock' || pkg || city || date;
  if (wantsPrice) {
    if (next.pkg) {
      replies.push({ text: tx.price(next.pkg, next.city), action: 'book' });
    } else if (intent === 'price' || intent === 'unknown') {
      replies.push({ text: tx.priceAll });
    }
  }

  if (replies.length === 0) {
    replies.push({ text: intent === 'price' || intent === 'availability' ? tx.ask : tx.unknown });
  }
  return { ctx: next, replies };
}
