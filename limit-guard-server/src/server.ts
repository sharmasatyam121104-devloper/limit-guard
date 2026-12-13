import dotenv from "dotenv"
// Load environment specific file first (e.g. .env.production) then fall back
// to .env. dotenv never overrides values already present in process.env, so
// platform-provided variables (Render/Vercel) always win.
dotenv.config({ path: `.env.${process.env.NODE_ENV || "development"}` })
dotenv.config()

import connectDB from "./config/db.config"

import app from './app'

const start = async () => {
    await connectDB()

    const port = Number(process.env.PORT) || 8080;
    const server = app.listen(port, "0.0.0.0", ()=>{
        console.log(`server is running on port ${port}`);
    })

    const shutdown = async (signal: string) => {
        console.log(`${signal} received, shutting down gracefully`);
        server.close(async () => {
            try {
                // Upstash Redis is HTTP-based, so there is no persistent
                // connection to close here.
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
