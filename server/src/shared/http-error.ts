
import type {
  ErrorRequestHandler,
} from "express";
import { AppError } from "../errors/AppError.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  console.error("API error:", {
    name: error instanceof Error ? error.name : "UnknownError",
    message: error instanceof Error ? error.message : "Unknown error",
    statusCode: error instanceof AppError ? error.statusCode : 500,
  });

  if (res.headersSent) {
    return;
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError
    ? error.message
    : "An unexpected server error occurred.";

  res.status(statusCode).json({
    success: false,
    error: message,
  });
};
