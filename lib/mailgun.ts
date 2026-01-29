/**
 * Sends the 1-page snapshot report via Mailgun.
 * Returns true if sent, false if not configured or on failure.
 */

export interface ReportPayload {
  email: string;
  grade: string;
  score: number;
  revenueAtRiskLow: number;
  revenueAtRiskHigh: number;
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export async function sendReportEmail(payload: ReportPayload): Promise<boolean> {
  const apiKey = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  const from = process.env.MAILGUN_FROM;

  if (!apiKey || !domain || !from) return false;

  const text = `
Risk Assessment – Snapshot Report

Grade: ${payload.grade}
Score: ${payload.score}/100
Estimated revenue-at-risk: ${formatCurrency(payload.revenueAtRiskLow)} – ${formatCurrency(payload.revenueAtRiskHigh)}

This is an automated snapshot. For details, use the Risk Assessment Tool.
  `.trim();

  const form = new FormData();
  form.set("from", from);
  form.set("to", payload.email);
  form.set("subject", "Your Risk Assessment Snapshot");
  form.set("text", text);

  const res = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}`,
    },
    body: form,
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("Mailgun error:", err);
    return false;
  }
  return true;
}
