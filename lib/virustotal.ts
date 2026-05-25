import axios from "axios";
import { LRUCache } from "lru-cache";
import { VirusTotalAnalysis } from "./analyzer";

const VT_API_BASE = "https://www.virustotal.com/api/v3";

const CACHE_TTL = 1000 * 60 * 60 * 4;

const vtCache = new LRUCache<string, VirusTotalAnalysis>({
  max: 1000,
  ttl: CACHE_TTL,
});

function getApiKey(): string | null {
  const key = process.env.VIRUSTOTAL_API_KEY;
  if (!key || key.trim().length === 0) {
    return null;
  }
  return key.trim();
}

function isVTApiConfig() {
  const key = getApiKey();
  if (!key) return null;
  return {
    headers: {
      "x-apikey": key,
      "Accept": "application/json",
    },
  };
}

export function isVirusTotalAvailable(): boolean {
  return getApiKey() !== null;
}

function getUrlId(url: string): string {
  return Buffer.from(url).toString("base64url");
}

function normalizeUrlForVt(url: string): string {
  return url.trim();
}

export async function getVirusTotalAnalysis(url: string): Promise<VirusTotalAnalysis | null> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }

  const normalized = normalizeUrlForVt(url);
  const urlId = getUrlId(normalized);

  const cached = vtCache.get(`vt:${urlId}`);
  if (cached) {
    return cached;
  }

  const config = isVTApiConfig();
  if (!config) return null;

  try {
    let analysisData: VirusTotalAnalysis | null = null;

    try {
      const getResponse = await axios.get(
        `${VT_API_BASE}/urls/${urlId}`,
        {
          ...config,
          timeout: 15000,
        }
      );

      if (getResponse.data?.data?.attributes?.last_analysis_stats) {
        const stats = getResponse.data.data.attributes.last_analysis_stats;
        analysisData = {
          malicious: stats.malicious ?? 0,
          suspicious: stats.suspicious ?? 0,
          harmless: stats.harmless ?? 0,
          undetected: stats.undetected ?? 0,
          timeout: stats.timeout ?? 0,
          lastAnalysisDate: getResponse.data.data.attributes.last_analysis_date,
          urlId,
        };
      }
    } catch (e: any) {
      if (e.response?.status !== 404) {
        throw e;
      }
    }

    if (!analysisData) {
      try {
        const scanResponse = await axios.post(
          `${VT_API_BASE}/urls`,
          { url: normalized },
          {
            ...config,
            timeout: 15000,
            headers: {
              ...config.headers,
              "Content-Type": "application/x-www-form-urlencoded",
            },
          }
        );

        if (scanResponse.data?.data?.id) {
          const analysisId = scanResponse.data.data.id;
          analysisData = {
            malicious: 0,
            suspicious: 0,
            harmless: 0,
            undetected: 0,
            timeout: 0,
            urlId: analysisId,
          };
        }
      } catch (scanErr: any) {
        console.error("[VirusTotal] Scan submission failed:", scanErr.message);
        return null;
      }
    }

    if (analysisData) {
      if (analysisData.lastAnalysisDate) {
        vtCache.set(`vt:${urlId}`, analysisData);
      }
      return analysisData;
    }

    return null;
  } catch (err) {
    console.error("[VirusTotal] API error:", err);
    return null;
  }
}
