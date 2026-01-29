"use client";

import { useCallback, useMemo, useState } from "react";
import {
  type AssessmentInputs,
  type AuditFrequency,
  type DocumentationLevel,
  runScoring,
} from "@/lib/scoring";

const AUDIT_OPTIONS: { value: AuditFrequency; label: string }[] = [
  { value: "quarterly", label: "Quarterly" },
  { value: "semi-annual", label: "Semi-annual" },
  { value: "annual", label: "Annual" },
  { value: "none", label: "None" },
];

const DOC_OPTIONS: { value: DocumentationLevel; label: string }[] = [
  { value: "minimal", label: "Minimal" },
  { value: "partial", label: "Partial" },
  { value: "comprehensive", label: "Comprehensive" },
  { value: "certified", label: "Certified" },
];

const DEFAULT_INPUTS: AssessmentInputs = {
  complianceReadiness: 70,
  dataSecurityLevel: 70,
  auditFrequency: "annual",
  staffTrainingLevel: 60,
  documentationMaturity: "partial",
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

const GRADE_COLORS: Record<string, string> = {
  A: "text-emerald-600 dark:text-emerald-400",
  B: "text-sky-600 dark:text-sky-400",
  C: "text-amber-600 dark:text-amber-400",
  D: "text-orange-600 dark:text-orange-400",
  F: "text-red-600 dark:text-red-400",
};

export default function Home() {
  const [inputs, setInputs] = useState<AssessmentInputs>(DEFAULT_INPUTS);
  const [email, setEmail] = useState("");
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const result = useMemo(() => runScoring(inputs), [inputs]);

  const updateInput = useCallback(<K extends keyof AssessmentInputs>(
    key: K,
    value: AssessmentInputs[K]
  ) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    setSubmitStatus("loading");
    setSubmitMessage("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...inputs,
          score: result.score,
          grade: result.grade,
          revenueAtRiskLow: result.revenueAtRiskLow,
          revenueAtRiskHigh: result.revenueAtRiskHigh,
          email: email.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setSubmitStatus("success");
      setSubmitMessage(
        data.reportSent
          ? "Saved. Check your email for the snapshot report."
          : "Assessment saved successfully."
      );
    } catch (e) {
      setSubmitStatus("error");
      setSubmitMessage(e instanceof Error ? e.message : "Something went wrong.");
    }
  }, [inputs, result, email]);

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <header className="text-center mb-14">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Risk Assessment Tool
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400 text-base sm:text-lg max-w-lg mx-auto">
            Evaluate your organization&apos;s risk profile and estimated
            revenue-at-risk. Results update as you adjust the inputs.
          </p>
        </header>

        <section className="space-y-10">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-medium text-slate-900 dark:text-white mb-6">
              Your inputs
            </h2>

            <div className="space-y-8">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Compliance readiness
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={inputs.complianceReadiness}
                  onChange={(e) =>
                    updateInput("complianceReadiness", Number(e.target.value))
                  }
                  className="w-full"
                />
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {inputs.complianceReadiness}%
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Data security level
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={inputs.dataSecurityLevel}
                  onChange={(e) =>
                    updateInput("dataSecurityLevel", Number(e.target.value))
                  }
                  className="w-full"
                />
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {inputs.dataSecurityLevel}%
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Audit frequency
                </label>
                <div className="flex flex-wrap gap-2">
                  {AUDIT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateInput("auditFrequency", opt.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        inputs.auditFrequency === opt.value
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Staff training level
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={inputs.staffTrainingLevel}
                  onChange={(e) =>
                    updateInput("staffTrainingLevel", Number(e.target.value))
                  }
                  className="w-full"
                />
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {inputs.staffTrainingLevel}%
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Documentation maturity
                </label>
                <div className="flex flex-wrap gap-2">
                  {DOC_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateInput("documentationMaturity", opt.value)
                      }
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        inputs.documentationMaturity === opt.value
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-medium text-slate-900 dark:text-white mb-4">
              Results
            </h2>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-4">
              <div>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Grade
                </span>
                <p
                  className={`text-3xl font-semibold ${GRADE_COLORS[result.grade] ?? "text-slate-900 dark:text-white"}`}
                >
                  {result.grade}
                </p>
              </div>
              <div>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Score
                </span>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {result.score}/100
                </p>
              </div>
              <div>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Est. revenue-at-risk
                </span>
                <p className="text-xl font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(result.revenueAtRiskLow)} –{" "}
                  {formatCurrency(result.revenueAtRiskHigh)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-medium text-slate-900 dark:text-white mb-4">
              Save & optional report
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Submissions are stored securely. Enter your email to receive a
              1-page snapshot report.
            </p>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Email (optional)
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitStatus === "loading"}
                className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium bg-brand-600 text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {submitStatus === "loading" ? "Saving…" : "Save assessment"}
              </button>
              {submitMessage && (
                <p
                  className={`text-sm ${
                    submitStatus === "error"
                      ? "text-red-600 dark:text-red-400"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {submitMessage}
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="mt-16 text-center text-sm text-slate-500 dark:text-slate-400">
          Confidential. For internal risk assessment use.
        </footer>
      </div>
    </main>
  );
}
