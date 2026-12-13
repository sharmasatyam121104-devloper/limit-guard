import createError from "../../utils/createError"
import bcrypt from "bcrypt"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import UserModel from "./user.model"
import { LoginDto, SignupDto, updateProfileDto } from "./user.dto"
import { GetMeResponseInterface, LoginResponseInterface, LogoutResponseInterface, RotateTokenResponseInterface, SignupResponseInterface, UpadteProfileResponseInterface } from "./user.interface"
import genrateAccessToken from "./utils/genrateAccessToken"
import redis from "../../config/redis.config"

//signup with local
export const signup = async(body: SignupDto): Promise<SignupResponseInterface>=>{
    const {email, fullname, password} = body
    try {
        await UserModel.create({email, fullname, password})
    } catch (error) {
        if (typeof error === "object" && error !== null && (error as {code?: number}).code === 11000) {
            throw createError(409, "User already exists. Please login instead.")
        }
        throw error
    }
    return {message: "User registered successfully."}
}

//login with local
export const login = async(body: LoginDto): Promise<LoginResponseInterface>=>{
    const {email, password} = body
    const user = await UserModel.findOne({email})
    if(!user){
        throw createError(401, "Invalid credentials")
    }

    const isPasswordMatch = await bcrypt.compare(password, user?.password)
    if(!isPasswordMatch){
        throw createError(401, "Invalid credentials")
    }

    const refresh_token = crypto.randomBytes(64).toString("hex")
    const refresh_token_hash = crypto.createHash("sha256").update(refresh_token).digest("hex")

    const access_token =  genrateAccessToken(user._id, email)
    const userPayload = {
        refresh_token: refresh_token_hash,
        refresh_issued_at: new Date(),
        last_login: Date.now()
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
        user._id, 
        userPayload, 
        { new: true } // Update hone ke baad ka naya data return karega
    )
    .select("-password  -refresh_token");

    return {
        message: "User login successfully",
        access_token,
        refresh_token,
        user: updatedUser
    }
}

export const update_profile = async (body: updateProfileDto, userId: string): Promise<UpadteProfileResponseInterface> => {
    const { fullname, profile_image_url } = body;

    if (fullname === undefined && profile_image_url === undefined) {
        throw createError(400, "No changes detected.");
    }

    const user = await UserModel.findByIdAndUpdate(userId,
        {
        fullname,
        profile_image_url,
        },
        {
        new: true,
        runValidators: true,
        }
    ).select("-password -refresh_token");

    if (!user) {
        throw createError(404, "User not found.");
    }

    // Delete now and again after a short delay so an in-flight getMe
    // cannot re-cache the pre-update value for 300s
    await redis.del(`user:${userId}`);
    setTimeout(() => {
        redis.del(`user:${userId}`).catch(() => {});
    }, 2000);

    return {
        message: "Profile updated successfully.",
    };
};

export const rotate_token = async(refresh_token: string): Promise<RotateTokenResponseInterface>=>{
    if (!refresh_token) {
        throw createError(401, "Refresh token not found.");
    }

    const refresh_token_hash = crypto.createHash("sha256").update(refresh_token).digest("hex")

    const user = await UserModel.findOne({refresh_token: refresh_token_hash})

    if (!user) {
        throw createError(401, "Invalid refresh token.");
    }

    // Absolute server-side expiry (independent of cookie maxAge)
    const maxAgeMs = Number(process.env.REFRESH_TOKEN_EXPIRES)
    const issuedAt = user.refresh_issued_at ? new Date(user.refresh_issued_at).getTime() : null
    if (maxAgeMs > 0 && issuedAt !== null && Date.now() - issuedAt > maxAgeMs) {
        await UserModel.updateOne({_id: user._id}, {refresh_token: null, refresh_issued_at: null})
        throw createError(401, "Refresh token expired. Please login again.");
    }

    const access_token =  genrateAccessToken(user._id, user.email)
    const new_refresh_token = crypto.randomBytes(64).toString("hex")
    const new_refresh_token_hash = crypto.createHash("sha256").update(new_refresh_token).digest("hex")

    // Atomic rotation: only succeeds if the presented token is still the active one
    // (concurrent rotation / token reuse gets rejected instead of racing on save())
    const rotated = await UserModel.findOneAndUpdate(
        {_id: user._id, refresh_token: refresh_token_hash},
        {refresh_token: new_refresh_token_hash, refresh_issued_at: new Date()},
        {new: true}
    )

    if (!rotated) {
        throw createError(401, "Invalid refresh token.");
    }

    return {
        message: "Token rotated successfully.",
        access_token,
        refresh_token: new_refresh_token
    }
}

export const getMe = async(userId: string): Promise<GetMeResponseInterface>=>{
    const cacheKey = `user:${userId}`
    const cachedUser = await redis.get<GetMeResponseInterface["data"]>(cacheKey)
    if(cachedUser){
       return {data: cachedUser}
    }

    const myData = await UserModel.findById(userId).select("-password -refresh_token")
    if (!myData) {
        throw createError(404, "User not found.");
    }

    await redis.set(cacheKey, JSON.stringify(myData), { ex: 300 })
    return {data:myData}
}


export const logout = async(userId: string, access_token: string): Promise<LogoutResponseInterface>=>{
    const logoutData = await UserModel.findByIdAndUpdate(
        userId,
        {refresh_token: null, refresh_issued_at: null},
        {new: true}
    )
    if(!logoutData){
        throw createError(401, "Unauthorized Access.");
    }

    // Blacklist until the token's own expiry (works regardless of rotations)
    const decoded = jwt.decode(access_token) as {exp?: number} | null;
    const expiresInSeconds = decoded?.exp
        ? Math.max(0, decoded.exp - Math.floor(Date.now() / 1000))
        : 0;

    if (expiresInSeconds > 0) {
        await redis.set(`blacklist:${access_token}`, "true", { ex: expiresInSeconds });
    }

    await redis.del(`user:${userId}`);

    return {
        message: "User logged out successfully.",
    };
}