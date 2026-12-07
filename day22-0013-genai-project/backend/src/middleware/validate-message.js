const MAX_MESSAGE_LENGTH = 10000;

function invalidRequest(response, message) {
  response.status(400).json({ success: false, message });
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateCreateMessage(request, response, next) {
  if (!isPlainObject(request.body)) {
    return invalidRequest(response, 'A JSON object is required.');
  }
  if (Object.keys(request.body).some((key) => key !== 'content')) {
    return invalidRequest(response, 'Only the content field can be provided.');
  }
  if (typeof request.body.content !== 'string') {
    return invalidRequest(response, 'Message content must be a string.');
  }

  const content = request.body.content.trim();
  if (content.length < 1 || content.length > MAX_MESSAGE_LENGTH) {
    return invalidRequest(
      response,
      `Message content must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
    );
  }

  request.validatedMessage = { content };
  next();
}

export function validateMessagePagination(request, response, next) {
  const { page: pageValue, limit: limitValue } = request.query;
  const page = pageValue === undefined ? 1 : Number(pageValue);
  const limit = limitValue === undefined ? 20 : Number(limitValue);

  if (
    (pageValue !== undefined &&
      (typeof pageValue !== 'string' || !/^[1-9]\d*$/.test(pageValue))) ||
    (limitValue !== undefined &&
      (typeof limitValue !== 'string' || !/^[1-9]\d*$/.test(limitValue))) ||
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    limit > 50 ||
    page * limit > Number.MAX_SAFE_INTEGER
  ) {
    return invalidRequest(response, 'Page must be positive and limit must be between 1 and 50.');
  }

  request.validatedPagination = { page, limit };
  next();
}
