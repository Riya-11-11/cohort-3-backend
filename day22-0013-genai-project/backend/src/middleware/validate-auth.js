function invalidRequest(response, message) {
  response.status(400).json({ success: false, message });
}

function validateEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

export function validateRegistration(request, response, next) {
  const { name, email, password } = request.body ?? {};

  if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 80) {
    return invalidRequest(response, 'Name must be between 1 and 80 characters.');
  }
  if (!validateEmail(email)) {
    return invalidRequest(response, 'A valid email address is required.');
  }
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return invalidRequest(response, 'Password must be at least 8 characters and no more than 72 bytes.');
  }

  request.validatedAuth = { name: name.trim(), email: email.trim().toLowerCase(), password };
  next();
}

export function validateLogin(request, response, next) {
  const { email, password } = request.body ?? {};

  if (
    !validateEmail(email) ||
    typeof password !== 'string' ||
    password.length === 0 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return invalidRequest(response, 'A valid email and password are required.');
  }

  request.validatedAuth = { email: email.trim().toLowerCase(), password };
  next();
}
