/**
 * 個人情報(氏名・住所・生年月日等)をログに出さないための共通ロガー。
 * 生の値をそのままconsole出力するコードを書かず、必ずこのラッパーを経由する運用とする。
 */

const PII_KEYS = new Set([
  "name",
  "address",
  "honseki",
  "birthDate",
  "tel",
  "residentVoteCode",
  "sellerName",
  "buyerName",
  "customerName",
  "clientName",
  "clientAddress",
  "agentName",
  "agentAddress",
]);

function maskValue(key: string, value: unknown): unknown {
  if (PII_KEYS.has(key) && typeof value === "string" && value.length > 0) {
    return "***masked***";
  }
  return value;
}

function sanitize(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(sanitize);
  if (input && typeof input === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      result[key] = maskValue(key, typeof value === "object" ? sanitize(value) : value);
    }
    return result;
  }
  return input;
}

export const logger = {
  info(message: string, context?: Record<string, unknown>) {
    console.info(`[INFO] ${message}`, context ? sanitize(context) : "");
  },
  warn(message: string, context?: Record<string, unknown>) {
    console.warn(`[WARN] ${message}`, context ? sanitize(context) : "");
  },
  error(message: string, context?: Record<string, unknown>) {
    console.error(`[ERROR] ${message}`, context ? sanitize(context) : "");
  },
};
