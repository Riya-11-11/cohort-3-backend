export function notFound(request, response, next) {
  const error = new Error('Route not found.');
  error.statusCode = 404;
  next(error);
}
