class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  if (statusCode >= 500) {
    // Keep full error logging server-side without exposing internals in responses.
    console.error(err);
  }

  res.status(statusCode).json({ message });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
