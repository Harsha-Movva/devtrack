export function validateRequest(schemas) {
  return (request, _response, next) => {
    for (const [location, schema] of Object.entries(schemas)) {
      if (!schema) continue;
      const result = schema.safeParse(request[location]);
      if (!result.success) {
        const error = new Error('Invalid request');
        error.status = 400;
        error.details = result.error.issues.map(({ path, message }) => ({
          path: path.join('.'),
          message,
        }));
        return next(error);
      }
      request[location] = result.data;
    }
    next();
  };
}
