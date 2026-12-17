import { AUTH_COOKIE_NAME } from '../config/auth.js';
import { AUTH_COOKIE_OPTIONS } from '../config/env.js';
import { loginUser, registerUser } from '../services/auth.service.js';


function setAuthCookie(response, token) {
  //------------------------------response.cookie(name, value, options);
  response.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
}

export async function register(request, response) {
  const result = await registerUser(request.validatedAuth);
  //-------------------------------here, request.validatedAuth contains the validated registration data (like email and password) that has been processed by the validateRegistration middleware. The registerUser function handles the actual registration logic, such as creating a new user in the database and generating a JWT token for the user.
  setAuthCookie(response, result.token);
  response.status(201).json({ success: true, user: result.user });
}

export async function login(request, response) {
  const result = await loginUser(request.validatedAuth);
  setAuthCookie(response, result.token);
  response.status(200).json({ success: true, user: result.user });
}

export function logout(request, response) {
  const { maxAge, ...clearOptions } = AUTH_COOKIE_OPTIONS; 
  //---------------------------------- Remove maxAge from the options when clearing the cookie
  response.clearCookie(AUTH_COOKIE_NAME, clearOptions);
  response.status(200).json({ success: true, message: 'Logged out successfully.' });
}

export function currentUser(request, response) {
  response.status(200).json({ success: true, user: request.user }); 
  //--------------------------------------------------------request.user is set by the authenticate middleware, which extracts the user information from the JWT token in the authentication cookie. This function simply returns that user information in the response.
}














// Ye function authentication cookie set karta hai response object me, jisme token aur cookie options pass kiye jaate hain. REUSABLE FUNCTION

