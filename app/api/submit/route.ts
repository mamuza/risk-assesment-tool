import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { sendReportEmail } from "@/lib/mailgun";

export interface SubmitBody {
  complianceReadiness: number;
  dataSecurityLevel: number;
  auditFrequency: string;
  staffTrainingLevel: number;
  documentationMaturity: string;
  score: number;
  grade: string;
  revenueAtRiskLow: number;
  revenueAtRiskHigh: number;
  email: string | null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubmitBody;
    const {
      complianceReadiness,
      dataSecurityLevel,
      auditFrequency,
      staffTrainingLevel,
      documentationMaturity,
      score,
      grade,
      revenueAtRiskLow,
      revenueAtRiskHigh,
      email,
    } = body;

    if (
      typeof complianceReadiness !== "number" ||
      typeof dataSecurityLevel !== "number" ||
      typeof staffTrainingLevel !== "number" ||
      typeof score !== "number" ||
      typeof revenueAtRiskLow !== "number" ||
      typeof revenueAtRiskHigh !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid or missing numeric fields" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();
    const { error } = await supabase.from("submissions").insert({
      compliance_readiness: complianceReadiness,
      data_security_level: dataSecurityLevel,
      audit_frequency: auditFrequency,
      staff_training_level: staffTrainingLevel,
      documentation_maturity: documentationMaturity,
      score,
      grade,
      revenue_at_risk_low: revenueAtRiskLow,
      revenue_at_risk_high: revenueAtRiskHigh,
      email: email && email.trim() ? email.trim() : null,
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to save submission" },
        { status: 500 }
      );
    }

    let reportSent = false;
    if (email && email.trim()) {
      try {
        reportSent = await sendReportEmail({
          email: email.trim(),
          grade,
          score,
          revenueAtRiskLow,
          revenueAtRiskHigh,
        });
      } catch {
        // Optional: do not fail the request if email fails
      }
    }

    return NextResponse.json({ ok: true, reportSent });
  } catch (e) {
    console.error("Submit error:", e);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
