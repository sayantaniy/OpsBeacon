import { Router } from "express";
import {
  googleAuthCallbackHandler,
  googleAuthStartHandler,
  githubAuthStartHandler,
  githubAuthCallbackHandler,
  getMeHandler,
  loginUser,
  logoutHandler,
  registerUser,
} from "../services/auth.service.js";
import { registerSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { rateLimit } from "express-rate-limit";
import { ACCESS_TOKEN_COOKIE_NAME, ACCESS_TOKEN_COOKIE_OPTIONS } from "../config/jwt.js";

const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many authentication requests. Please try again later.",
});

authRouter.post("/register", authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid registration data",
      });
      return;
    }

    await registerUser(parsed.data);

    res.status(201).json({
      service: true,
      message: "Registration successfull.Please Login to continue.",
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { accessToken } = await loginUser(email, password);
    res.cookie(ACCESS_TOKEN_COOKIE_NAME, accessToken, ACCESS_TOKEN_COOKIE_OPTIONS);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
});

//google
authRouter.get("/google", googleAuthStartHandler);

authRouter.get("/google/callback", googleAuthCallbackHandler);

//github
authRouter.get("/github", githubAuthStartHandler);
authRouter.get("/github/callback", githubAuthCallbackHandler);

authRouter.get("/me", authenticate, getMeHandler);

authRouter.post("/logout", authenticate, logoutHandler);

export default authRouter;
