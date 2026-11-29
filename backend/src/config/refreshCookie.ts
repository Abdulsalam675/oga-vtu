const isProduction = process.env.NODE_ENV === "production";

const sameSite = isProduction ? "none" : "lax";

export const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
} as const;

export const clearRefreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite,
} as const;
