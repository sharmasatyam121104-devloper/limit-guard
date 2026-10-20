import { Response, NextFunction } from "express";
import redis from "../../config/redis.config";
import { SessionInterface } from "../user/user.interface";

const WINDOW_SIZE = 60; // seconds
const MAX_REQUESTS = 5;

// Atomic sliding-window log: prune + count + add in a single Redis eval.
// Returns { allowed: 0|1, used: count, resetIn: seconds }
const SLIDING_WINDOW_SCRIPT = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local max = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', key, 0, now - window)

local count = redis.call('ZCARD', key)
local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
local reset = window
if #oldest > 1 then
  reset = (tonumber(oldest[2]) + window) - now
end
if reset < 0 then
  reset = 0
end

if count >= max then
  return {0, count, reset}
end

redis.call('ZADD', key, now, member)
redis.call('EXPIRE', key, window)

return {1, count + 1, reset}
`;

export const rateLimiter = async (req: SessionInterface, res: Response, next: NextFunction) => {
  try {
    const key = `rate:${req.userId}`;
    const currentTime = Math.floor(Date.now() / 1000);
    const member = `${currentTime}-${req.userId}-${Math.random()}`;

    const result = (await redis.eval(
      SLIDING_WINDOW_SCRIPT,
      1,
      key,
      String(currentTime),
      String(WINDOW_SIZE),
      String(MAX_REQUESTS),
      member
    )) as [number, number, number];

    const [allowed, used, resetIn] = result;

    if (!allowed) {
      const retryAfter = Math.max(resetIn, 1);
      res.set("Retry-After", String(retryAfter));

      return res.status(429).json({
        success: false,
        message: "Too many requests",
        data: {
          status: "Blocked",
          limit: MAX_REQUESTS,
          used,
          remaining: 0,
          resetIn,
        },
      });
    }

    res.locals.requestStartTime = Date.now();

    next();
  } catch (error) {
    next(error);
  }
};

export const getRateLimitDetails = async (userId: string) => {
  const key = `rate:${userId}`;

  const currentTime = Math.floor(Date.now() / 1000);
  const windowStart = currentTime - WINDOW_SIZE;

  // Remove expired requests
  await redis.zremrangebyscore(key, 0, windowStart);

  // Current used requests
  const used = await redis.zcard(key);

  // Remaining requests
  const remaining = Math.max(MAX_REQUESTS - used, 0);

  // Real reset time: when the oldest request leaves the window
  let resetIn = 0;
  const oldest = (await redis.zrange(key, 0, 0, "WITHSCORES")) as string[];
  if (oldest.length > 1) {
    resetIn = Math.max(Number(oldest[1]) + WINDOW_SIZE - currentTime, 0);
  }

  return {
    data: {
      status: used >= MAX_REQUESTS ? "Blocked" : "Active",
      rateLimit: `${MAX_REQUESTS} / minute`,
      usedRequests: used,
      remainingRequests: remaining,
      windowReset: `${resetIn} sec`,
    },
  };
};
