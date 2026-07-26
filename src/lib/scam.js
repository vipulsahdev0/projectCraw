// Scam detection logic.
// A "Potential Scam Warning" is shown only when BOTH conditions are true:
//   1. Price is significantly below the historical average (< 70% of average).
//   2. Seller URL is suspicious (high-risk TLDs, phishing patterns, or flagged by
//      external reputation APIs — Google Safe Browsing / VirusTotal / URLScan).
//
// External API checks are optional and gracefully degrade when no API key is
// configured. The heuristic TLD + pattern check always runs as a baseline.

import axios from 'axios';

const HIGH_RISK_TLDS = ['xyz', 'top', 'click', 'zip', 'gq', 'tk', 'cf', 'ml', 'ga'];
const PHISHING_PATTERNS = [
  /login[-_]?verify/i,
  /account[-_]?confirm/i,
  /secure[-_]?update/i,
  /free[-_]?gift/i,
  /bit\.ly/i,
  /tinyurl/i,
  /[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}/, // raw IP URLs
];

function getTld(url) {
  try {
    const host = new URL(url).hostname;
    const parts = host.split('.');
    return parts[parts.length - 1];
  } catch {
    return '';
  }
}

export function isSuspiciousUrl(url) {
  if (!url) return false;
  const tld = getTld(url);
  if (HIGH_RISK_TLDS.includes(tld)) return true;
  return PHISHING_PATTERNS.some((re) => re.test(url));
}

export function isPriceBelowAverage(price, average) {
  if (!average || average <= 0 || price == null) return false;
  return price < average * 0.7;
}

/**
 * Determine whether a product listing should be flagged as a potential scam.
 * @param {Object} params
 * @param {number} params.price          Current listing price.
 * @param {number} params.average       Historical average price.
 * @param {string} params.sellerUrl      Seller / product URL to inspect.
 * @param {Object} [params.external]     Optional external reputation flags.
 * @returns {{isScam: boolean, reasons: string[]}}
 */
export function detectScam({ price, average, sellerUrl, external }) {
  const reasons = [];

  const priceFlagged = isPriceBelowAverage(price, average);
  const urlHeuristic = isSuspiciousUrl(sellerUrl);
  const urlExternal =
    external && (external.safeBrowsing?.malicious || external.virusTotal?.malicious || external.urlScan?.malicious);
  const urlFlagged = urlHeuristic || Boolean(urlExternal);

  if (priceFlagged) {
    reasons.push('Price is significantly below the historical average');
  }
  if (urlHeuristic) {
    reasons.push(`Seller URL uses a high-risk TLD or phishing pattern`);
  }
  if (urlExternal) {
    reasons.push('Seller URL flagged by external reputation service');
  }

  const isScam = priceFlagged && urlFlagged;
  return { isScam, reasons };
}

/**
 * Optional external check via Google Safe Browsing.
 * Disabled by default (no API key in this environment). Returns null when unavailable.
 */
export async function checkSafeBrowsing(url, apiKey) {
  if (!apiKey || !url) return null;
  try {
    const body = {
      client: { clientId: 'apsd', clientVersion: '1.0' },
      threatInfo: {
        threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url }],
      },
    };
    const res = await axios.post(
      `https://safebrowsing.googleapis.com/v4/threatMatches:fetch?key=${apiKey}`,
      body,
    );
    return { malicious: (res.data.matches || []).length > 0 };
  } catch {
    return null;
  }
}
