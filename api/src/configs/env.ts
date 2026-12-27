// ─── Node Env ────────────────────────────────────────────────────────────────

type NodeEnv = "development" | "test" | "production";

const getNodeEnv = (): NodeEnv => {
  const env = (Bun.env.NODE_ENV || "development").toLowerCase();
  if (env === "development" || env === "test" || env === "production") {
    return env as NodeEnv;
  }
  return "development";
};

// ─── Generic Helpers ─────────────────────────────────────────────────────────

const requireEnv = (key: string): string => {
  const value = Bun.env[key];
  if (!value) throw new Error(`Environment variable "${key}" is required but not set.`);
  return value;
};

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseStringList = (value: string | undefined): string[] | undefined => {
  if (!value) return undefined;
  return value.split(",").map((v) => v.trim()).filter((v) => v.length > 0);
};

const parseApiKeyArray = (value: string | undefined): string[] => {
  if (!value) return [];
  let cleaned = value.trim();
  if (cleaned.startsWith("[") && cleaned.endsWith("]")) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.split(",").map((v) => v.trim()).filter((v) => v.length > 0);
};

const parseAudience = (value: string | undefined): string | string[] | undefined => {
  if (!value) return undefined;
  if (value.includes(",")) return parseStringList(value) as string[];
  return value;
};

// ─── Config Shape ────────────────────────────────────────────────────────────

interface EnvConfig {
  // App
  nodeEnv: NodeEnv;
  isDev: boolean;
  isTest: boolean;
  isProd: boolean;
  port: number;
  appName: string;

  // URLs
  apiUrl: string;
  clientUrl: string;
  adminUrl: string;

  // Clerk Auth
  clerkSecretKey: string;
  clerkWebhookSecret?: string;
  clerkJwtAudience?: string | string[];
  clerkAuthorizedParties?: string[];

  // Database
  databaseUrl: string;
  mongoUri: string;
  mongoDbName?: string;

  // Judge0
  judge0BaseUrl?: string;
  judge0ApiKey?: string;
  judge0ApiHost?: string;
  judge0VmName?: string;
  judge0VmIdleTimeoutHours: number;

  // AI
  newApiToken: string;
  newApiBaseUrl: string;
  geminiApiKeys: string[];

  // Redis
  redisUrl: string;

  // Clist API
  clistUsername?: string;
  clistApiKey?: string;

  // LeetCode API
  leetcodeApiUrl?: string;

  // YouTube Data API v3
  youtubeApiKey?: string;
  youtubeChannelId?: string;

  // Logging
  logLevel: string;
  logPretty: boolean;

  // Cloudinary
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
}

// ─── Config Export ───────────────────────────────────────────────────────────

const nodeEnv = getNodeEnv();

export const config: EnvConfig = {
  // App
  nodeEnv,
  isDev: nodeEnv === "development",
  isTest: nodeEnv === "test",
  isProd: nodeEnv === "production",
  port: parseNumber(Bun.env.PORT, 3000),
  appName: Bun.env.APP_NAME || "coding-arena-api",

  // URLs
  apiUrl: Bun.env.API_URL || "http://localhost:3000",
  clientUrl: Bun.env.CLIENT_URL || "http://localhost:3001",
  adminUrl: Bun.env.ADMIN_URL || "http://localhost:3002",

  // Clerk Auth
  clerkSecretKey: requireEnv("CLERK_SECRET_KEY"),
  clerkWebhookSecret: Bun.env.CLERK_WEBHOOK_SECRET,
  clerkJwtAudience: parseAudience(Bun.env.CLERK_JWT_AUDIENCE),
  clerkAuthorizedParties: parseStringList(Bun.env.CLERK_AUTHORIZED_PARTIES),

  // Database
  databaseUrl: requireEnv("DATABASE_URL"),
  mongoUri: requireEnv("MONGODB_URI"),
  mongoDbName: Bun.env.MONGODB_DB_NAME,

  // Judge0
  judge0BaseUrl: Bun.env.JUDGE0_BASE_URL,
  judge0ApiKey: Bun.env.JUDGE0_API_KEY,
  judge0ApiHost: Bun.env.JUDGE0_API_HOST,
  judge0VmName: Bun.env.JUDGE0_VM_NAME,
  judge0VmIdleTimeoutHours: parseNumber(Bun.env.JUDGE0_VM_IDLE_TIMEOUT_HOURS, 2),

  // AI
  newApiToken: Bun.env.NEW_API_TOKEN || requireEnv("NEW_API_TOKEN"),
  newApiBaseUrl: (() => {
    const url = Bun.env.NEW_API_BASE_URL || Bun.env.ONE_API_BASE_URL || "http://localhost:3000";
    return url.endsWith("/v1") ? url : `${url.replace(/\/$/, "")}/v1`;
  })(),
  geminiApiKeys: parseStringList(Bun.env.GEMINI_API_KEYS) || (Bun.env.GEMINI_API_KEY ? [Bun.env.GEMINI_API_KEY] : []),

  // Redis
  redisUrl: Bun.env.REDIS_URL || "redis://localhost:6379",

  // Clist API
  clistUsername: Bun.env.CLIST_USERNAME,
  clistApiKey: Bun.env.CLIST_API_KEY,

  // LeetCode API
  leetcodeApiUrl: Bun.env.LEETCODE_API_URL,

  // YouTube Data API v3
  youtubeApiKey: Bun.env.YOUTUBE_API_KEY,
  youtubeChannelId: Bun.env.YOUTUBE_CHANNEL_ID,

  // Logging
  logLevel: Bun.env.LOG_LEVEL || "info",
  logPretty: Bun.env.LOG_PRETTY === "true",

  // Cloudinary
  cloudinaryCloudName: requireEnv("CLOUDINARY_CLOUD_NAME"),
  cloudinaryApiKey: requireEnv("CLOUDINARY_API_KEY"),
  cloudinaryApiSecret: requireEnv("CLOUDINARY_API_SECRET"),
};
