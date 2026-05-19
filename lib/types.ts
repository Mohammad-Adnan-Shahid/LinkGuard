
export type RiskStatus = "safe" | "suspicious" | "dangerous";

export interface LinkResult {
  url: string;
  status: RiskStatus;
  riskScore: number;
  reasons: string[];
  domain: string;
  scannedAt: string;
}

export interface TextScanRequest {
  text: string;
}

export interface WebpageScanRequest {
  url: string;
}

export interface ScanResponse {
  links: LinkResult[];
  fileName?: string;
  pageTitle?: string;
  totalFound: number;
}
