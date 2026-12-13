import dotenv from "dotenv"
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
