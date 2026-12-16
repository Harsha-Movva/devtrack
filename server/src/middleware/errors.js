export function notFoundHandler(_request, _response, next) {
  const error = new Error('Resource not found');
  error.status = 404;
  next(error);
}

export function errorHandler(error, _request, response, _next) {
  if (response.headersSent) {
    return _next(error);
  }

  const status = error.status
    ?? (error.statusCode
      ?? (error.name === 'ValidationError' || error.name === 'SyntaxError'
        ? 400
        : error.code === 11000
          ? 409
          : 500));
  const message = status >= 500 ? 'Internal server error' : error.message;
  response.status(status).json({
    error: {
      message,
      ...(error.details ? { details: error.details } : {}),
    },
  });
}
