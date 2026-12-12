import { getApiUrl, getGoogleAuthUrl } from "./api-url";
import { saveAuthSession, signOut } from "./auth-session";

interface BackendUser {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string | null;
  role: string;
  status?: string;
}

interface AuthResponse {
  success: boolean;
  token: string;
  user: BackendUser;
  error?: string;
}

async function postJson<T>(
  path: string,
  payload: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(`${getApiUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = (await response.json().catch(() => null)) as
    | (T & { error?: string; message?: string })
    | null;

  if (!response.ok) {
    throw new Error(
      result?.error || result?.message || "The request could not be completed.",
    );
  }

  if (!result) {
    throw new Error("The server returned an invalid response.");
  }

  return result;
}

function toFrontendUser(user: BackendUser) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    user_metadata: {
      full_name: user.fullName,
      fullName: user.fullName,
      role: user.role,
      authProvider: "password",
    },
    app_metadata: { providers: ["password"] },
  };
}

function saveAuthResponse(response: AuthResponse) {
  if (!response.token || !response.user?.id) {
    throw new Error("The server did not return a valid sign-in session.");
  }

  const user = toFrontendUser(response.user);
  saveAuthSession(response.token, user);
  return {
    user,
    session: { access_token: response.token, user },
  };
}

/** Send the verification code before showing the customer registration OTP modal. */
export async function requestRegistrationOtp(email: string) {
  return postJson<{ success: boolean; message?: string }>(
    "/api/otp/send-otp",
    { email: email.trim().toLowerCase() },
  );
}

/** Create a verified customer account and establish its backend JWT session. */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
  otp: string,
) {
  const response = await postJson<AuthResponse>("/api/auth/register", {
    email: email.trim().toLowerCase(),
    password,
    fullName: fullName.trim(),
    otp,
  });
  return saveAuthResponse(response);
}

/** Customer and phone-based account login through the backend JWT API. */
export async function signInWithEmail(email: string, password: string) {
  const response = await postJson<AuthResponse>("/api/auth/login", {
    email: email.trim().toLowerCase(),
    password,
  });
  return saveAuthResponse(response);
}

export async function signInWithPhone(phone: string, password: string) {
  const response = await postJson<AuthResponse>("/api/auth/login", {
    phone: phone.trim(),
    password,
  });
  return saveAuthResponse(response);
}

/** Start Google OAuth directly at the custom backend endpoint. */
export function signInWithGoogle() {
  window.location.assign(getGoogleAuthUrl());
}

/** Request a time-limited password-reset link from the backend. */
export async function requestPasswordReset(email: string) {
  await postJson<{ success: boolean; message?: string }>(
    "/api/auth/password-reset/request",
    { email: email.trim().toLowerCase() },
  );
}

/** Set a new password using the one-time token from the reset email. */
export async function updatePassword(token: string, newPassword: string) {
  await postJson<{ success: boolean; message?: string }>(
    "/api/auth/password-reset/confirm",
    { token, password: newPassword },
  );
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  const response = await fetch(`${getApiUrl()}/api/auth/password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${window.localStorage.getItem("aladdin_auth_token") || ""}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const result = (await response.json().catch(() => null)) as
    | { error?: string; message?: string }
    | null;

  if (!response.ok) {
    throw new Error(
      result?.error || result?.message || "Unable to change the password.",
    );
  }
}

export { signOut };
