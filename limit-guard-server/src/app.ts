import express from "express";
import helmet from "helmet";
const app = express()

// Behind a reverse proxy (Render/Vercel/Nginx), trust the first hop so that
// secure cookies, req.ip and express-rate-limit read the real client IP
// instead of the proxy IP.
app.set("trust proxy", 1)

import cookieParser from "cookie-parser"
import { corsOptions } from "./config/cors.config";

app.use(corsOptions)
app.use(helmet())
app.use(express.json())
app.use(express.urlencoded({extended: false}))
app.use(cookieParser())

// Lightweight liveness probe for Render/Vercel health checks.
app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime() })
})



import notFound from "./middleware/notFound";
import errorHandler from "./middleware/errorHandler";
import UserRouter from "./module/user/user.route";
import PlayGroundRouter from "./module/playGround/playGround.routes";
import ActivityRouter from "./module/activity/activity.route";
import RateLimiterRouter from "./module/rateLimit/rateLimit.routes";
import UsageRouter from "./module/usage/usage.routes";

app.use('/user', UserRouter)
app.use('/play-ground', PlayGroundRouter)
app.use('/activity', ActivityRouter)
app.use('/rate-limit', RateLimiterRouter)
app.use('/usage', UsageRouter)
app.use(notFound);
app.use(errorHandler);


export default app;
