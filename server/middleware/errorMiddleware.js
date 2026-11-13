/**
 * 404 Not Found Middleware
 * Catches unhandled routes and returns a standard JSON error response
 */
export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Not Found - ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Global Error Handling Middleware
 * Catches errors thrown or passed via next(err) and formats them into clean, safe JSON responses.
 * Unexpected internal errors (500) are logged on the server and return a safe generic message.
 */
export const errorHandler = (err, req, res, next) => {
  // Prioritize error object status (e.g. from express.json parser), then response status, defaulting to 500
  let statusCode =
    err.status ||
    err.statusCode ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  let message = 'Internal Server Error';

  // 1. JSON Parser SyntaxError (Malformed JSON in request body)
  if (err instanceof SyntaxError && (err.status === 400 || err.statusCode === 400) && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON syntax in request body';
  }
  // 2. Mongoose Bad ObjectId (CastError)
  else if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }
  // 3. Mongoose Schema Validation Error
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
  }
  // 4. MongoDB Duplicate Key Error (Code 11000)
  else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value entered for ${field}`;
  }
  // 5. Explicit client errors (4xx) created with custom messages
  else if (statusCode >= 400 && statusCode < 500 && err.message) {
    message = err.message;
  }
  // 6. Unexpected internal server error (500)
  else {
    statusCode = 500;
    message = 'Internal Server Error';
    // Log detailed internal error securely on the server console without exposing it to the client
    console.error(`[Server Error 500] ${req.method} ${req.originalUrl}:`, err.message || err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
