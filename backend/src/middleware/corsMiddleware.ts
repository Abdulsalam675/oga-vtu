import cors from "cors";

const configuredOrigins = process.env.FRONTEND_ORIGINS;
if (process.env.NODE_ENV === "production" && !configuredOrigins?.trim()) {
  throw new Error("FRONTEND_ORIGINS must be configured in production");
}

const allowedOrigins = new Set(
  (configuredOrigins || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

export const corsMiddleware = cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});
