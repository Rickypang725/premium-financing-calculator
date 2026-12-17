const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percentPointsFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const factorFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export type StressTone = "strong" | "positive" | "caution" | "neutral" | "negative";

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatRatio(value: number | null): string {
  return value === null ? "—" : percentageFormatter.format(value);
}

export function formatPercentPoints(value: number): string {
  return `${percentPointsFormatter.format(value)}%`;
}

export function formatFactor(value: number | null): string {
  return value === null ? "—" : `${factorFormatter.format(value)}×`;
}

export function stressTone(value: number | null): StressTone {
  if (value === null) {
    return "neutral";
  }
  if (value < 0) {
    return "negative";
  }
  if (value > 0.1) {
    return "strong";
  }
  if (value > 0.07) {
    return "positive";
  }
  if (value > 0.04) {
    return "caution";
  }
  return "neutral";
}
