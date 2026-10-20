import dotenv from "dotenv"
dotenv.config()

import connectDB from "./config/db.config"

import redis from './config/redis.config'
import app from './app'

const start = async () => {
    await connectDB()

    const port = Number(process.env.PORT) || 8080;
    const server = app.listen(port,()=>{
        console.log(`server is running on port ${port}`);
    })

    const shutdown = async (signal: string) => {
        console.log(`${signal} received, shutting down gracefully`);
        server.close(async () => {
            try {
                await redis.quit();
            } finally {
                process.exit(0);
            }
        });
        // Force exit if graceful shutdown hangs
        setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start()
