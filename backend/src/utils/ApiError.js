'use strict';

/**
 * Error type that carries everything the API error handler needs.
 * Keeping errors explicit makes controllers/services readable and gives the
 * frontend stable machine-readable error codes.
 */
class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = true;
  }

  static badRequest(message, details) {
    return new ApiError(400, 'VALIDATION_ERROR', message, details);
  }

  static notFound(message = 'Resource not found', details) {
    return new ApiError(404, 'NOT_FOUND', message, details);
  }

  static conflict(code, message, details) {
    return new ApiError(409, code, message, details);
  }

  static forbidden(message, details) {
    return new ApiError(403, 'FORBIDDEN', message, details);
  }
}

module.exports = ApiError;
