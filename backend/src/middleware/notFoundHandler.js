'use strict';

const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(
    ApiError.notFound(
      `No API route matches ${req.method} ${req.originalUrl}.`,
    ),
  );
}

module.exports = notFoundHandler;
