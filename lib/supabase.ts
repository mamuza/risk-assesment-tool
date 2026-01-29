import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type DbSubmission = {
  id?: string;
  created_at?: string;
  compliance_readiness: number;
  data_security_level: number;
  audit_frequency: string;
  staff_training_level: number;
  documentation_maturity: string;
  score: number;
  grade: string;
  revenue_at_risk_low: number;
  revenue_at_risk_high: number;
  email: string | null;
};
