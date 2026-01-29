import { NextResponse } from "next/server";
import { sendReportEmail } from "@/lib/mailgun";

/**
 * POST /api/send-report – Sends snapshot report via Mailgun.
 * Body: { email, grade, score, revenueAtRiskLow, revenueAtRiskHigh }
 * If Mailgun is not configured, returns 200 with sent: false.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      email,
      grade,
      score,
      revenueAtRiskLow,
      revenueAtRiskHigh,
    } = body as {
      email: string;
      grade: string;
      score: number;
      revenueAtRiskLow: number;
      revenueAtRiskHigh: number;
    };

    if (!email || typeof score !== "number") {
      return NextResponse.json(
        { error: "Missing email or score" },
        { status: 400 }
      );
    }

    const sent = await sendReportEmail({
      email,
      grade: grade ?? "—",
      score,
      revenueAtRiskLow: revenueAtRiskLow ?? 0,
      revenueAtRiskHigh: revenueAtRiskHigh ?? 0,
    });

    return NextResponse.json({ sent });
  } catch (e) {
    console.error("Send report error:", e);
    return NextResponse.json(
      { sent: false, error: "Server error" },
      { status: 500 }
    );
  }
}
