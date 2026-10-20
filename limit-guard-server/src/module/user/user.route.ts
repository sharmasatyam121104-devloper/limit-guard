import { Router } from "express";
import dtoMiddleware from "../../middleware/dtoMiddleware";
import { authRateLimiter } from "../../middleware/authRateLimiter";

import { getMe, login, logout, rotate_token, signup, update_profile } from "./user.controller";
import { loginDtoSchema, signupDtoSchema, updateProfileDtoSchema } from "./user.dto";
import authMiddleware from "../../middleware/authMiddleware";

const UserRouter = Router()

UserRouter.post('/signup', authRateLimiter, dtoMiddleware(signupDtoSchema), signup)
UserRouter.post('/login', authRateLimiter, dtoMiddleware(loginDtoSchema), login)
UserRouter.get('/rotate_token', authRateLimiter, rotate_token)
UserRouter.put('/update-profile', authMiddleware, dtoMiddleware(updateProfileDtoSchema), update_profile)
UserRouter.get('/getMe', authMiddleware, getMe)
UserRouter.post('/logout', authMiddleware, logout)


export default UserRouter;
