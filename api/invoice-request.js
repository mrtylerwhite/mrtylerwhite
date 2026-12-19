/**
 * Builder Kickoff "Request an invoice": saves the request in Kit.
 *
 * Upserts the requester with four custom fields (Invoice company, Invoice billing
 * email, Invoice seats, Invoice PO number) and tags them
 * "Invoice request: Builder Kickoff", so every open request is one tag filter
 * away in Kit. Same bot protection as the signup routes (api/_lib/bot-guard).
 *
 * Required env (never expose to client):
 *   KIT_API_KEY: Kit API v4 key (X-Kit-Api-Key), same key the other routes use
 * Optional env override:
 *   KIT_INVOICE_REQUEST_TAG_ID (default 27596315)
 */

const { checkBot, validEmail, emailProblem, logBlocked } = require("./_lib/bot-guard");
const { attributionFields } = require("./_lib/attribution");

const KIT_API_BASE = "https://api.kit.com/v4";
const GENERIC_ERROR = "Something went wrong. Please try again, or email tyler@mrtylerwhite.com.";

function alreadyParsedBody(req) {
  const b = req.body;
  if (b == null) return null;
  if (typeof b === "string") {
    try { return JSON.parse(b || "{}"); } catch { return {}; }
  }
  if (Buffer.isBuffer(b)) {
    try { return JSON.parse(b.toString("utf8") || "{}"); } catch { return {}; }
  }
  if (typeof b === "object") return b;
  return null;
}

function readJsonFromStream(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
    req.on("error", reject);
  });
}

function clean(value, max) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

async function kit(apiKey, path, payload) {
  return fetch(`${KIT_API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Kit-Api-Key": apiKey },
    body: JSON.stringify(payload),
  });
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ success: false, error: GENERIC_ERROR });
  }

  let body = alreadyParsedBody(req);
  if (body == null) body = await readJsonFromStream(req);

  const firstName = clean(body.firstName, 80);
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const companyName = clean(body.companyName, 120);
  const billingEmail = typeof body.billingEmail === "string" ? body.billingEmail.trim() : "";
  const poNumber = clean(body.poNumber, 60);
  const seats = Math.min(Math.max(parseInt(body.seats, 10) || 1, 1), 100);

  if (!firstName) return res.status(400).json({ success: false, error: "Please add your name." });
  if (!email || !validEmail(email)) return res.status(400).json({ success: false, error: "Please add a valid work email." });
  if (!companyName) return res.status(400).json({ success: false, error: "Please add your company name." });
  if (billingEmail && !validEmail(billingEmail)) {
    return res.status(400).json({ success: false, error: "The billing email doesn't look right." });
  }

  const guard = await checkBot(req, body);
  if (!guard.ok) {
    logBlocked("invoice-request", guard);
    if (guard.silent) return res.status(200).json({ success: true });
    return res.status(guard.status).json({ success: false, error: guard.error });
  }

  const emailIssue = await emailProblem(email);
  if (emailIssue) return res.status(400).json({ success: false, error: emailIssue });

  const apiKey = process.env.KIT_API_KEY;
  const tagId = process.env.KIT_INVOICE_REQUEST_TAG_ID || "27596315";
  if (!apiKey) return res.status(503).json({ success: false, error: GENERIC_ERROR });

  const fields = attributionFields(body);
  fields.invoice_company = companyName;
  fields.invoice_billing_email = billingEmail || email;
  fields.invoice_seats = String(seats);
  if (poNumber) fields.invoice_po_number = poNumber;

  try {
    const sub = await kit(apiKey, "/subscribers", { email_address: email, first_name: firstName, fields });
    if (sub.status < 200 || sub.status >= 300) {
      return res.status(502).json({ success: false, error: GENERIC_ERROR });
    }
    const tag = await kit(apiKey, `/tags/${encodeURIComponent(tagId)}/subscribers`, { email_address: email });
    if (tag.status < 200 || tag.status >= 300) {
      return res.status(502).json({ success: false, error: GENERIC_ERROR });
    }
    return res.status(200).json({ success: true });
  } catch (_) {
    return res.status(502).json({ success: false, error: GENERIC_ERROR });
  }
};
