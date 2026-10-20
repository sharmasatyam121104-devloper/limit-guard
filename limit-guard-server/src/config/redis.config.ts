import dotenv from "dotenv";
dotenv.config();

import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  throw new Error("Upstash Redis URL or token not found");
}

const redis = new Redis({
  url,
  token,
});

// Connection check
redis.ping()
  .then((result) => {
    console.log("[Redis] Connected");
    console.log("[Redis] Ping result:", result);
  })
  .catch((error: unknown) => {
    console.error("[Redis] Connection failed:", error);
  });

export default redis;