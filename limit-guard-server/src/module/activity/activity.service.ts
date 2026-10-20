import redis from "../../config/redis.config"
import createError from "../../utils/createError";
import { activityDto } from "./activity.dto";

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
    const data = await redis.lrange(`activity:${userId}`, 0, 9)
    if(!data || data.length === 0){
        throw createError(404, "Any Activity Not Found.")
    }
    const parsed = data.flatMap((items)=>{
        try {
            return [JSON.parse(items)]
        } catch {
            return []
        }
    })
    return {data: parsed}
}