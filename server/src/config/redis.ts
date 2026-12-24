import { Redis } from "ioredis";
import { env } from "./env.js";

export function createRedisConnection(options: { maxRetriesPerRequest?: number | null } = {}) {
  return new Redis(env.redisUrl, options);
}
