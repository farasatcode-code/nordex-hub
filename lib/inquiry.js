export const CONTACT_INFO = {
  email: "info@nordexhub.com",
  phone: "03118608350",
  phoneHref: "tel:03118608350",
  whatsappUrl: "https://wa.me/923118608350",
  location: "Gilgit-Baltistan, Pakistan",
  hours: "Monday – Saturday, 9:00 AM – 6:00 PM (PST)",
};

export const OFFICIAL_INQUIRY_EMAIL = "farasat.code@gmail.com";

export const INQUIRY_SERVICES = [
  "Software & Digital Systems",
  "Advanced Technology & AI Solutions",
  "IT Services & Professional Consulting",
  "Government Technology Solutions",
  "Procurement & Equipment Supply",
  "Other / General Inquiry",
];

export const PHONE_ERROR_MESSAGE = "Please enter a valid Pakistani phone number (e.g. 03001234567, 0300-1234567, +923001234567)";

export function sanitizePhoneInput(value) {
  const raw = String(value ?? "");
  const hasPlus = raw.trim().startsWith("+");
  let digits = raw.replace(/\D/g, "");

  const startsIntl = hasPlus || digits.startsWith("92") || digits.startsWith("0092");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  const maxDigits = startsIntl ? 12 : 11;
  digits = digits.slice(0, maxDigits);

  let out = "";
  let di = 0;
  for (let i = 0; i < raw.length && di < digits.length; i += 1) {
    const ch = raw[i];
    if (/\d/.test(ch)) {
      out += digits[di++];
    } else if (ch === "+" && i === 0 && hasPlus) {
      out += "+";
    } else if ((ch === " " || ch === "-") && out.length > 0) {
      out += ch;
    }
  }
  while (di < digits.length) out += digits[di++];
  return out;
}

export function normalizePakistaniPhone(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("92") && digits.length === 12) digits = `0${digits.slice(2)}`;
  if (digits.startsWith("3") && digits.length === 10) digits = `0${digits}`;
  return digits;
}

export function isValidPakistaniPhone(value) {
  return /^03\d{9}$/.test(normalizePakistaniPhone(value));
}

const EMPTY_INQUIRY = {
  fullName: "",
  organization: "",
  email: "",
  phone: "",
  service: "",
  details: "",
  website: "",
};

export function createEmptyInquiry(source = "") {
  return { ...EMPTY_INQUIRY, source };
}

export function buildInquirySummary(values) {
  return [
    ["Source", values.source || "Website"],
    ["Full Name", values.fullName || "Not provided"],
    ["Organization / Company Name", values.organization || "Not provided"],
    ["Email Address", values.email],
    ["Phone / WhatsApp Number", values.phone],
    ["Service Required", values.service || "Not selected"],
    ["Project Details / Scope Description", values.details || "Not provided"],
  ]
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

export async function submitInquiry(values) {
  const normalizedPhone = normalizePakistaniPhone(values.phone);
  if (!isValidPakistaniPhone(normalizedPhone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }

  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...values, phone: normalizedPhone }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.ok || !data?.id) {
      const detail = data?.resend?.message ? ` (${data.resend.message})` : "";
      return {
        ok: false,
        error:
          (data?.error || "Unable to send your inquiry right now. Please try again or email us directly.") + detail,
      };
    }

    return { ok: true, id: data.id };
  } catch {
    return {
      ok: false,
      error: "Unable to send your inquiry right now. Please check your connection and try again.",
    };
  }
}
