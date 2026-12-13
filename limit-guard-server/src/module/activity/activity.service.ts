import redis from "../../config/redis.config"
import createError from "../../utils/createError";
import { activityDto } from "./activity.dto";

type activityRecord = {
    type: string;
    message: string;
    status: string;
    createdAt: number;
};

export const logActivity = async(payload: activityDto)=>{
    await redis.lpush(
        `activity:${payload.userId}`,
        JSON.stringify({
            type: payload.type,
            message: payload.message,
            status: payload.status,
            createdAt: Date.now()
        })
    )
    await redis.ltrim(`activity:${payload.userId}`, 0, 99);

    return;
}

export const getRecentActivity = async(userId: string)=>{
    const data = await redis.lrange<activityRecord | string>(`activity:${userId}`, 0, 9)
    if(!data || data.length === 0){
        throw createError(404, "Any Activity Not Found.")
    }
    // Upstash deserializes stored JSON automatically, so items normally arrive
    // as objects; fall back to parsing for any legacy raw strings.
    const parsed = data.flatMap((items)=>{
        if (typeof items === "string") {
            try {
                return [JSON.parse(items) as activityRecord]
            } catch {
                return []
            }
        }
        return [items]
    })
    return {data: parsed}
}