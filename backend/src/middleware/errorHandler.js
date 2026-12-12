'use strict';

const ApiError = require('../utils/ApiError');
const config = require('../config');

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred.';
  let details;

  if (error instanceof ApiError) {
    status = error.status;
    code = error.code;
    message = error.message;
    details = error.details;
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    code = 'INVALID_JSON';
    message = 'The request body contains invalid JSON.';
  } else if (error.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'The request body is too large.';
  } else if (error.status && Number.isInteger(error.status) && error.status < 500) {
    status = error.status;
    code = 'REQUEST_ERROR';
    message = error.message;
  }

  if (status >= 500) {
    // Keep the full error in server logs, never in the client response.
    console.error(`[error] ${req.method} ${req.originalUrl}`, error);
  }

  const response = {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    meta: {
      method: req.method,
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
    },
  };

  if (config.nodeEnv === 'development' && status >= 500) {
    response.error.debug = error.message;
  }

  res.status(status).json(response);
}

module.exports = errorHandler;
