import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAKISTANI_PHONE_PATTERN = /^03\d{9}$/;

type InquiryPayload = {
  fullName?: string;
  organization?: string;
  email?: string;
  phone?: string;
  service?: string;
  details?: string;
  source?: string;
  website?: string;
  companyWebsite?: string;
};

function normalizePhone(value: unknown) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("92") && digits.length === 12) digits = `0${digits.slice(2)}`;
  if (digits.startsWith("3") && digits.length === 10) digits = `0${digits}`;
  return digits;
}

function asText(value: unknown, maxLength: number) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  console.log("inquiry route hit");
  let payload: InquiryPayload;
  try {
    payload = (await request.json()) as InquiryPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const fullName = asText(payload.fullName, 120);
  const organization = asText(payload.organization, 160);
  const email = asText(payload.email, 254).toLowerCase();
  const rawPhone = asText(payload.phone, 40);
  const phone = normalizePhone(rawPhone);
  const service = asText(payload.service, 160);
  const details = asText(payload.details, 4000);
  const source = asText(payload.source, 80) || "Website";
  const honeypot = asText(payload.companyWebsite || payload.website, 200);
  const receivedFields = Object.keys(payload ?? {});

  if (honeypot.trim()) {
    console.warn("inquiry validation failed: honeypot", { receivedFields, honeypot, phone: rawPhone });
    return NextResponse.json(
      { ok: false, error: "Spam check failed. Please refresh the page and try again." },
      { status: 400 },
    );
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    console.warn("inquiry validation failed: email", { receivedFields, phone: rawPhone, honeypot });
    return NextResponse.json(
      { ok: false, error: "A valid email address is required." },
      { status: 400 },
    );
  }

  if (!PAKISTANI_PHONE_PATTERN.test(phone)) {
    console.warn("inquiry validation failed: phone", { receivedFields, phone: rawPhone, normalizedPhone: phone, honeypot });
    return NextResponse.json(
      {
        ok: false,
        error: "Please enter a valid Pakistani phone number (03001234567, 0300-1234567, +923001234567).",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.INQUIRY_TO_EMAIL || "farasat.code@gmail.com";
  const fromEmail =
    process.env.INQUIRY_FROM_EMAIL || "Nordex Hub Website <onboarding@resend.dev>";

  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Email service is not configured. Please email us directly at farasat.code@gmail.com.",
      },
      { status: 503 },
    );
  }

  const rows: Array<[string, string]> = [
    ["Source", source],
    ["Full Name", fullName || "Not provided"],
    ["Organization / Company Name", organization || "Not provided"],
    ["Email Address", email],
    ["Phone / WhatsApp Number", phone],
    ["Service Required", service || "Not selected"],
    ["Project Details / Scope Description", details || "Not provided"],
  ];

  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827">
      <h2 style="margin:0 0 16px">New Official Inquiry</h2>
      <table style="border-collapse:collapse;width:100%;max-width:720px">
        ${rows
          .map(
            ([label, value]) => `
              <tr>
                <th style="text-align:left;vertical-align:top;padding:8px 12px 8px 0;border-bottom:1px solid #e5e7eb;width:220px">${escapeHtml(label)}</th>
                <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(value)}</td>
              </tr>`,
          )
          .join("")}
      </table>
    </div>
  `.trim();

  const subjectName = fullName || organization || email;

  let resendResponse: Response;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: "Official Inquiry",
        text: `Subject: Official Inquiry - ${subjectName}\n\n${text}`,
        html,
      }),
    });
  } catch (error) {
    console.error("Resend inquiry request failed:", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Unable to send inquiry right now. Please try again later." },
      { status: 502 },
    );
  }

  let data: { id?: string; message?: string; name?: string; statusCode?: number } | null = null;
  let rawBody = "";
  try {
    rawBody = await resendResponse.text();
    data = rawBody
      ? (JSON.parse(rawBody) as { id?: string; message?: string; name?: string; statusCode?: number })
      : null;
  } catch {
    console.error("Resend inquiry non-JSON response:", {
      status: resendResponse.status,
      body: rawBody.slice(0, 500),
    });
    return NextResponse.json(
      { ok: false, error: "Unable to send inquiry right now. Please try again later." },
      { status: 502 },
    );
  }

  if (resendResponse.status !== 200 || !data?.id) {
    console.error("Resend inquiry error:", {
      status: resendResponse.status,
      id: data?.id ?? null,
      name: data?.name ?? null,
      message: data?.message ?? null,
      statusCode: data?.statusCode ?? null,
      body: rawBody.slice(0, 500),
    });
    return NextResponse.json(
      {
        ok: false,
        error: data?.message || "Unable to send inquiry right now. Please try again later.",
        resend: { status: resendResponse.status, name: data?.name ?? null, message: data?.message ?? null },
      },
      { status: 502 },
    );
  }

  console.log("Resend inquiry success:", { status: resendResponse.status, id: data.id });
  return NextResponse.json({ ok: true, id: data.id });
}
