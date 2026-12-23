import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { API_BASE_URL, calculateProjection } from "./api";
import {
  formatFactor,
  formatPercentPoints,
  formatRatio,
  formatUsd,
  stressTone,
} from "./format";
import type {
  CalculationResult,
  ProjectionRequest,
  ProjectionValue,
} from "./types";
import { RESULT_METRIC_KEY } from "./types";
import "./App.css";

interface ScalarFormState {
  totalPremium: string;
  discountPercent: string;
  surrender0Percent: string;
  ltvPercent: string;
  bankFx: string;
  fwdFx: string;
  achievementPercent: string;
  stressYear: string;
}

interface RateBracketFormRow {
  id: number;
  endYear: string;
  rate: string;
}

interface BenefitFormRow {
  id: number;
  year: string;
  guaranteed: string;
  reversionary: string;
  special: string;
}

const INITIAL_SCALARS: ScalarFormState = {
  totalPremium: "120000",
  discountPercent: "5",
  surrender0Percent: "80",
  ltvPercent: "95",
  bankFx: "7.75",
  fwdFx: "7.85",
  achievementPercent: "100",
  stressYear: "20",
};

const initialRateRows = (): RateBracketFormRow[] => [
  { id: 1, endYear: "0", rate: "4.11" },
];

const initialBenefitRows = (): BenefitFormRow[] => [
  { year: "1", guaranteed: "75000", reversionary: "0", special: "0" },
  { year: "2", guaranteed: "77000", reversionary: "500", special: "1000" },
  { year: "3", guaranteed: "79000", reversionary: "1000", special: "2000" },
  { year: "4", guaranteed: "81000", reversionary: "2000", special: "4000" },
  { year: "5", guaranteed: "85000", reversionary: "5000", special: "10000" },
  { year: "6", guaranteed: "87000", reversionary: "6000", special: "12000" },
  { year: "7", guaranteed: "89000", reversionary: "7500", special: "15000" },
  { year: "8", guaranteed: "91000", reversionary: "9000", special: "18000" },
  { year: "9", guaranteed: "93000", reversionary: "10500", special: "21000" },
  { year: "10", guaranteed: "95000", reversionary: "12000", special: "25000" },
  { year: "15", guaranteed: "110000", reversionary: "25000", special: "50000" },
  { year: "20", guaranteed: "130000", reversionary: "45000", special: "85000" },
  { year: "25", guaranteed: "155000", reversionary: "75000", special: "135000" },
  { year: "30", guaranteed: "185000", reversionary: "115000", special: "205000" },
].map((row, index) => ({ id: index + 1, ...row }));

const PROJECTION_METRICS = [
  "year",
  "interest",
  "surrender",
  "gross",
  "net",
  RESULT_METRIC_KEY,
];

const PROJECTION_LABELS: Record<string, string> = {
  year: "Year",
  interest: "Annual interest",
  surrender: "Surrender value",
  gross: "Cash after loan",
  net: "Net profit",
  [RESULT_METRIC_KEY]: RESULT_METRIC_KEY.toUpperCase(),
};

function asNumber(value: string): number {
  return Number(value);
}

function formatProjectionValue(metric: string, value: ProjectionValue): string {
  if (metric === "year") {
    return typeof value === "number" ? String(value) : "—";
  }
  if (metric === RESULT_METRIC_KEY) {
    return formatRatio(typeof value === "number" ? value : null);
  }
  return typeof value === "number" ? formatUsd(value) : "—";
}

export default function App() {
  const [scalars, setScalars] = useState(INITIAL_SCALARS);
  const [rateRows, setRateRows] = useState(initialRateRows);
  const [benefitRows, setBenefitRows] = useState(initialBenefitRows);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const nextRateId = useRef(2);
  const nextBenefitId = useRef(initialBenefitRows().length + 1);

  const updateScalar = (key: keyof ScalarFormState, value: string) => {
    setScalars((current) => ({ ...current, [key]: value }));
  };

  const updateRateRow = (
    id: number,
    key: Exclude<keyof RateBracketFormRow, "id">,
    value: string,
  ) => {
    setRateRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  };

  const updateBenefitRow = (
    id: number,
    key: Exclude<keyof BenefitFormRow, "id">,
    value: string,
  ) => {
    setBenefitRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  };

  const addRateRow = () => {
    const id = nextRateId.current;
    nextRateId.current += 1;
    setRateRows((current) => [...current, { id, endYear: "", rate: "" }]);
  };

  const removeRateRow = (id: number) => {
    setRateRows((current) => current.filter((row) => row.id !== id));
  };

  const addBenefitRow = () => {
    const id = nextBenefitId.current;
    nextBenefitId.current += 1;
    setBenefitRows((current) => [
      ...current,
      { id, year: "", guaranteed: "", reversionary: "", special: "" },
    ]);
  };

  const removeBenefitRow = (id: number) => {
    setBenefitRows((current) => current.filter((row) => row.id !== id));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const payload: ProjectionRequest = {
      total_premium: asNumber(scalars.totalPremium),
      discount_percent: asNumber(scalars.discountPercent),
      surrender0_percent: asNumber(scalars.surrender0Percent),
      ltv_percent: asNumber(scalars.ltvPercent),
      bank_fx: asNumber(scalars.bankFx),
      fwd_fx: asNumber(scalars.fwdFx),
      rate_brackets: rateRows.map((row) => ({
        end_year: asNumber(row.endYear),
        rate: asNumber(row.rate),
      })),
      achievement_percent: asNumber(scalars.achievementPercent),
      benefit_table: benefitRows.map((row) => ({
        year: asNumber(row.year),
        guaranteed: asNumber(row.guaranteed),
        reversionary: asNumber(row.reversionary),
        special: asNumber(row.special),
      })),
    };

    try {
      setResult(await calculateProjection(payload, asNumber(scalars.stressYear)));
    } catch (requestError) {
      setResult(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The API request failed unexpectedly.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const summary = result?.projection.summary ?? null;
  const projectionRows = result?.projection.projection ?? [];
  const matrix = result?.stress.matrix ?? null;

  return (
    <>
      <header className="app-header">
        <div className="header-content">
          <p className="eyebrow">API-backed advisory model</p>
          <h1>Premium Financing Calculator</h1>
          <p>
            Submit policy and loan assumptions to the backend API, then review
            the projection and stress-test matrix returned by the calculation
            engine.
          </p>
        </div>
      </header>

      <main className="app-shell" aria-busy={isLoading}>
        <section className="panel form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Inputs</p>
              <h2>Scenario parameters</h2>
            </div>
            <span className="endpoint-badge">{API_BASE_URL}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                <span>Total premium (USD)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={scalars.totalPremium}
                  onChange={(event) => updateScalar("totalPremium", event.target.value)}
                />
              </label>
              <label>
                <span>Premium discount (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={scalars.discountPercent}
                  onChange={(event) => updateScalar("discountPercent", event.target.value)}
                />
              </label>
              <label>
                <span>First-day surrender (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={scalars.surrender0Percent}
                  onChange={(event) => updateScalar("surrender0Percent", event.target.value)}
                />
              </label>
              <label>
                <span>Loan-to-value (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={scalars.ltvPercent}
                  onChange={(event) => updateScalar("ltvPercent", event.target.value)}
                />
              </label>
              <label>
                <span>Bank FX</span>
                <input
                  type="number"
                  min="0"
                  step="0.0001"
                  required
                  value={scalars.bankFx}
                  onChange={(event) => updateScalar("bankFx", event.target.value)}
                />
              </label>
              <label>
                <span>FWD FX</span>
                <input
                  type="number"
                  min="0"
                  step="0.0001"
                  required
                  value={scalars.fwdFx}
                  onChange={(event) => updateScalar("fwdFx", event.target.value)}
                />
              </label>
              <label>
                <span>Achievement ratio (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={scalars.achievementPercent}
                  onChange={(event) => updateScalar("achievementPercent", event.target.value)}
                />
              </label>
              <label>
                <span>Stress-test year</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={scalars.stressYear}
                  onChange={(event) => updateScalar("stressYear", event.target.value)}
                />
              </label>
            </div>

            <section className="subsection">
              <div className="table-heading">
                <div>
                  <h3>Loan rate brackets</h3>
                  <p>Use end year 0 for the open segment.</p>
                </div>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={addRateRow}
                  disabled={rateRows.length >= 3}
                >
                  Add bracket
                </button>
              </div>
              <div className="table-scroll">
                <table className="editable-table">
                  <thead>
                    <tr>
                      <th>End year</th>
                      <th>Rate (%)</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {rateRows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            required
                            value={row.endYear}
                            onChange={(event) =>
                              updateRateRow(row.id, "endYear", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={row.rate}
                            onChange={(event) =>
                              updateRateRow(row.id, "rate", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => removeRateRow(row.id)}
                            disabled={rateRows.length === 1}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="subsection">
              <div className="table-heading">
                <div>
                  <h3>Benefit illustration</h3>
                  <p>Enter one row for each policy year supplied by the proposal.</p>
                </div>
                <button type="button" className="secondary-button" onClick={addBenefitRow}>
                  Add year
                </button>
              </div>
              <div className="table-scroll">
                <table className="editable-table benefit-table">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Guaranteed</th>
                      <th>Reversionary</th>
                      <th>Special</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {benefitRows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            required
                            value={row.year}
                            onChange={(event) =>
                              updateBenefitRow(row.id, "year", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={row.guaranteed}
                            onChange={(event) =>
                              updateBenefitRow(row.id, "guaranteed", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={row.reversionary}
                            onChange={(event) =>
                              updateBenefitRow(row.id, "reversionary", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={row.special}
                            onChange={(event) =>
                              updateBenefitRow(row.id, "special", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => removeBenefitRow(row.id)}
                            disabled={benefitRows.length === 1}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="form-actions">
              <p>
                Validation remains server-side; the browser sends these inputs to
                the API without applying financing formulas.
              </p>
              <button type="submit" className="primary-button" disabled={isLoading}>
                {isLoading ? "Calculating…" : "Calculate projection"}
              </button>
            </div>
          </form>
        </section>

        <aside className="results-column">
          {error !== null && (
            <section className="panel error-panel" role="alert">
              <h2>API request failed</h2>
              <p>{error}</p>
            </section>
          )}

          {result === null && error === null && (
            <section className="panel empty-state">
              <p className="eyebrow">Results</p>
              <h2>Projection output</h2>
              <p>
                Submit the scenario to load the summary cards, annual table, and
                stress matrix from the backend API.
              </p>
            </section>
          )}

          {summary !== null && (
            <section className="summary-grid" aria-label="Projection summary">
              <article className="kpi-card">
                <span>Initial outlay</span>
                <strong>{formatUsd(summary.outlay)}</strong>
                <small>Negative values represent cash outflow.</small>
              </article>
              <article className="kpi-card">
                <span>Loan principal</span>
                <strong>{formatUsd(summary.loan)}</strong>
                <small>USD value returned by the projection summary.</small>
              </article>
              <article className="kpi-card">
                <span>Leverage</span>
                <strong>{formatFactor(summary.leverage)}</strong>
                <small>Business ratio returned by the backend.</small>
              </article>
            </section>
          )}

          {projectionRows.length > 0 && (
            <section className="panel results-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Projection</p>
                  <h2>Annual detail</h2>
                </div>
              </div>
              <div className="table-scroll">
                <table className="results-table">
                  <thead>
                    <tr>
                      {PROJECTION_METRICS.map((metric) => (
                        <th key={metric}>{PROJECTION_LABELS[metric] ?? metric}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {projectionRows.map((row) => (
                      <tr key={row.year}>
                        {PROJECTION_METRICS.map((metric) => (
                          <td key={metric}>
                            {formatProjectionValue(metric, row[metric])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {matrix !== null && (
            <section className="panel results-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Stress test</p>
                  <h2>Rate × achievement matrix</h2>
                </div>
              </div>
              <div className="table-scroll">
                <table className="stress-table">
                  <thead>
                    <tr>
                      <th>Achievement</th>
                      {matrix.rate_columns.map((rate) => (
                        <th key={rate}>{formatPercentPoints(rate)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.rows.map((row, rowIndex) => (
                      <tr key={matrix.achievement_rows[rowIndex]}>
                        <th>{formatPercentPoints(matrix.achievement_rows[rowIndex])}</th>
                        {row.map((cell) => {
                          const metricValue = cell[RESULT_METRIC_KEY];
                          const ratioValue =
                            typeof metricValue === "number" ? metricValue : null;
                          return (
                            <td
                              key={cell.rate}
                              className={`stress-cell ${stressTone(ratioValue)}`}
                            >
                              {formatRatio(ratioValue)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="stress-legend" aria-label="Stress colour legend">
                <span><i className="legend-swatch strong" />Above 10%</span>
                <span><i className="legend-swatch positive" />Above 7%</span>
                <span><i className="legend-swatch caution" />Above 4%</span>
                <span><i className="legend-swatch negative" />Below 0%</span>
              </div>
            </section>
          )}

          {result !== null && (
            <p className="disclaimer">{result.projection.disclaimer}</p>
          )}
        </aside>
      </main>
    </>
  );
}
