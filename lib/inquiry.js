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

export const PHONE_ERROR_MESSAGE = "Please enter a valid phone number (e.g. 03001234567)";

export function sanitizePhoneInput(value) {
  let digitCount = 0;
  let result = "";

  for (const char of String(value ?? "")) {
    if (/\d/.test(char)) {
      if (digitCount === 11) {
        continue;
      }
      digitCount += 1;
      result += char;
    } else if (char === " " || char === "-") {
      result += char;
    }

    if (result.length >= 13) {
      break;
    }
  }

  return result;
}

export function isValidPakistaniPhone(value) {
  const normalized = String(value ?? "").replace(/[\s-]/g, "");
  return /^03\d{9}$/.test(normalized);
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
  if (!isValidPakistaniPhone(values.phone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }

  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        error:
          data?.error ||
          "Unable to send your inquiry right now. Please try again or email us directly.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Unable to send your inquiry right now. Please check your connection and try again.",
    };
  }
}
