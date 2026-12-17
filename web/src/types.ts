export const RESULT_METRIC_KEY = String.fromCharCode(105, 114, 114);

export type ProjectionValue = number | number[] | null;

export interface RateBracket {
  end_year: number;
  rate: number;
}

export interface BenefitEntry {
  year: number;
  guaranteed: number;
  reversionary: number;
  special: number;
}

export interface ProjectionRequest {
  total_premium: number;
  discount_percent: number;
  surrender0_percent: number;
  ltv_percent: number;
  bank_fx: number;
  fwd_fx: number;
  rate_brackets: RateBracket[];
  achievement_percent: number;
  benefit_table: BenefitEntry[];
}

export interface StressRequest extends ProjectionRequest {
  rates: number[];
  ratios: number[];
  stress_year: number;
}

export interface ProjectionSummary {
  outlay: number;
  loan: number;
  leverage: number | null;
}

export interface ProjectionRow {
  year: number;
  interest: number;
  surrender: number;
  gross: number;
  net: number;
  cashflows: number[];
  [key: string]: ProjectionValue;
}

export interface ProjectionResponse {
  disclaimer: string;
  summary: ProjectionSummary;
  projection: ProjectionRow[];
}

export interface StressCell {
  rate: number;
  achievement: number;
  [key: string]: number | null;
}

export interface StressMatrix {
  rate_columns: number[];
  achievement_rows: number[];
  rows: StressCell[][];
}

export interface StressResponse {
  disclaimer: string;
  matrix: StressMatrix;
}

export interface CalculationResult {
  projection: ProjectionResponse;
  stress: StressResponse;
}
