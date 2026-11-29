import rateLimit from "express-rate-limit";

const MINUTE = 60 * 1000;

// Helper so every limiter has the same response shape
function createLimiter(windowMs: number, limit: number, message: string) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { status: false, message },
  });
}

export const requestOtpLimiter = createLimiter(
  15 * MINUTE,
  5,
  "Too many code requests. Please try again in a few minutes.",
);

export const verifyOtpLimiter = createLimiter(
  15 * MINUTE,
  10,
  "Too many verification attempts. Please try again later.",
);

export const loginLimiter = createLimiter(
  15 * MINUTE,
  5,
  "Too many login attempts. Please try again later.",
);

export const signupLimiter = createLimiter(
  60 * MINUTE,
  10,
  "Too many signup attempts. Please try again later.",
);

export const resetPasswordLimiter = createLimiter(
  15 * MINUTE,
  5,
  "Too many password reset attempts. Please try again later.",
);

export const refreshLimiter = createLimiter(
  15 * MINUTE,
  60,
  "Too many requests. Please slow down.",
);
