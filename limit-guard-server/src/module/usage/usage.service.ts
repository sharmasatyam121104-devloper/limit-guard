import redis from "../../config/redis.config";

interface endpointInterface {
    endpointName: string;
    status: string;
    statusCode: number;
    latency: number;
}

const MAX_ENTRIES = 1000;
const USAGE_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const usageData = async (userId: string, endpointData: endpointInterface) => {
    const key = `usage:${userId}`;
    await redis.rpush(key, JSON.stringify(endpointData));
    await redis.ltrim(key, 0, MAX_ENTRIES - 1);
    await redis.expire(key, USAGE_TTL_SECONDS);
};

export const getUsageData = async (userId: string) => {
  const data = await redis.lrange<endpointInterface | string>(`usage:${userId}`, 0, MAX_ENTRIES - 1);

  // Upstash deserializes stored JSON automatically, so items normally arrive
  // as objects; fall back to parsing for any legacy raw strings.
  const parsedData = data.flatMap((item) => {
    if (typeof item === "string") {
      try {
        return [JSON.parse(item) as endpointInterface];
      } catch {
        return [];
      }
    }
    return [item];
  });

  return { data: parsedData };
};
