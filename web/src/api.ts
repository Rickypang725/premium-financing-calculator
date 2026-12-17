import type {
  CalculationResult,
  ProjectionRequest,
  ProjectionResponse,
  StressRequest,
  StressResponse,
} from "./types";

const STRESS_RATES = [2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5];
const STRESS_RATIOS = [100, 95, 90, 85, 80, 75, 70, 65, 60];

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

async function postJson<RequestBody, ResponseBody>(
  path: string,
  body: RequestBody,
): Promise<ResponseBody> {
  const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`API request failed with HTTP ${response.status}`);
  }

  return (await response.json()) as ResponseBody;
}

export async function calculateProjection(
  payload: ProjectionRequest,
  stressYear: number,
): Promise<CalculationResult> {
  const stressPayload: StressRequest = {
    ...payload,
    rates: STRESS_RATES,
    ratios: STRESS_RATIOS,
    stress_year: stressYear,
  };

  const [projection, stress] = await Promise.all([
    postJson<ProjectionRequest, ProjectionResponse>("/projection", payload),
    postJson<StressRequest, StressResponse>("/stress", stressPayload),
  ]);

  return { projection, stress };
}
