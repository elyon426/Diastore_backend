import rateLimit from "express-rate-limit";

// Public routes (unauthenticated)
export const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

// Authenticated routes (per-user)
export const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // requireAuth MUST run before this middleware
    return req.auth.userId; // always a string
  },
});
