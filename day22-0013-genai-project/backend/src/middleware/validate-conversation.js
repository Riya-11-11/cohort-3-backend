import mongoose from 'mongoose';

function invalidRequest(response, message) {
  response.status(400).json({ success: false, message });
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateTitle(title) {
  if (typeof title !== 'string') {
    return false;
  }

  const trimmedTitle = title.trim();
  return trimmedTitle.length >= 1 && trimmedTitle.length <= 120;
}

function validateTitleRequest(request, response, next, required) {
  const body = request.body;

  if (!required && body === undefined) {
    request.validatedConversation = {};
    return next();
  }
  if (!isPlainObject(body)) {
    return invalidRequest(response, 'A JSON object is required.');
  }
  if (Object.keys(body).some((key) => key !== 'title')) {
    return invalidRequest(response, 'Only the title field can be provided.');
  }
  if (!Object.hasOwn(body, 'title')) {
    if (required) {
      return invalidRequest(response, 'A title is required.');
    }
    request.validatedConversation = {};
    return next();
  }
  if (!validateTitle(body.title)) {
    return invalidRequest(response, 'Title must be between 1 and 120 characters.');
  }

  request.validatedConversation = { title: body.title.trim() };
  next();
}

export function validateConversationId(request, response, next) {
  if (!mongoose.isObjectIdOrHexString(request.params.conversationId)) {
    return invalidRequest(response, 'A valid conversation ID is required.');
  }
  next();
}

export function validateCreateConversation(request, response, next) {
  validateTitleRequest(request, response, next, false);
}

export function validateUpdateConversation(request, response, next) {
  validateTitleRequest(request, response, next, true);
}

export function validateConversationPagination(request, response, next) {
  const {
    page: pageValue,
    limit: limitValue,
    search: searchValue,
  } = request.query;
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
    page * limit > Number.MAX_SAFE_INTEGER ||
    (searchValue !== undefined &&
      (typeof searchValue !== 'string' || searchValue.trim().length > 120))
  ) {
    return invalidRequest(response, 'Page must be positive and limit must be between 1 and 50.');
  }

  request.validatedPagination = {
    page,
    limit,
    search: searchValue?.trim() || '',
  };
  next();
}
