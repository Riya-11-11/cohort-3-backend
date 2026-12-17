import jwt from 'jsonwebtoken'; //it helps togenerate, verify and decode JWT tokens
import { getUserById } from '../services/auth.service.js'; //it helps to get user by id from the database
import { AUTH_COOKIE_NAME } from '../config/auth.js'; //it helps to get the name of the cookie that stores the JWT token
import { JWT_SECRET } from '../config/env.js'; //use to verify the JWT token

// -----------------------Here, we are extracting the JsonWebTokenError and TokenExpiredError classes from the jwt module. These classes are used to handle specific errors that may occur during JWT verification.
const { JsonWebTokenError, TokenExpiredError } = jwt;

//----------------------------It is a helper function that sends a 401 Unauthorized response with a JSON message indicating that authentication is required.
function unauthorized(response) {
  response.status(401).json({ success: false, message: 'Authentication required.' });
}

export async function authenticate(request, response, next) {
  const token = request.cookies?.[AUTH_COOKIE_NAME]; 
  //------------------------------it helps to get the JWT token from the request cookies using the AUTH_COOKIE_NAME constant. If the cookie is not present, token will be undefined.

  if (!token) {
    return unauthorized(response);
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
      return unauthorized(response);
    }
    throw error;
  }

  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    return unauthorized(response);
  }

  // What is payload.sub? => payload.sub contains the user's ID stored inside the JWT payload.
  const user = await getUserById(payload.sub);
  if (!user) {
    return unauthorized(response);
  }

  // If the user is found and authenticated, we attach the user object to the request object for further use in subsequent middleware or route handlers.
  request.user = user;
  next();
}
