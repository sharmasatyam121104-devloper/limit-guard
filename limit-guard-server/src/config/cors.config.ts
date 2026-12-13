import cors from "cors";

// CLIENT_URL can hold one origin (or a comma-separated list for previews).
// Normalise trailing slashes, since the browser's Origin header never has one.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export const corsOptions = cors({
  origin: (origin, callback) => {
    // Allow same-origin / server-to-server requests (no Origin header) and
    // any explicitly whitelisted frontend origin.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
});
