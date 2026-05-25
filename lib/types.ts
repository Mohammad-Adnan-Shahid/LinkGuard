export type RiskStatus = "safe" | "suspicious" | "dangerous";

export interface LinkResult {
  url: string;
  status: RiskStatus;
  riskScore: number;
  reasons: string[];
  domain: string;
  scannedAt: string;
}
