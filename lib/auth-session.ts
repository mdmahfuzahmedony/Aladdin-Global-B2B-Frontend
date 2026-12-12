const ACCESS_TOKEN_KEY = "aladdin_auth_token";
const AUTH_USER_KEY = "aladdin_auth_user";
const AUTH_CHANGE_EVENT = "aladdin:auth-change";

export interface AuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  user_metadata: Record<string, unknown>;
  app_metadata: { providers: string[] };
  identities?: Array<{ provider?: string }>;
}

export interface AuthError {
  message: string;
}

export interface AuthSession {
  access_token: string;
  token_type: "bearer";
  expires_at: number;
  user: AuthUser;
}

interface TokenClaims {
  sub?: string;
  exp?: number;
  email?: string | null;
  phone?: string | null;
  fullName?: string | null;
  role?: string;
  authProvider?: string;
}

function decodeClaims(token: string): TokenClaims | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (character) =>
      character.charCodeAt(0),
    );
    return JSON.parse(new TextDecoder().decode(bytes)) as TokenClaims;
  } catch {
    return null;
  }
}

function createAuthUser(
  profile: Partial<AuthUser> | Record<string, unknown>,
  claims: TokenClaims,
): AuthUser {
  const profileRecord = profile as Record<string, unknown>;
  const profileMetadata =
    typeof profileRecord.user_metadata === "object" &&
    profileRecord.user_metadata !== null
      ? (profileRecord.user_metadata as Record<string, unknown>)
      : {};
  const fullName =
    (profileRecord.fullName as string | null | undefined) ??
    (profileMetadata.fullName as string | undefined) ??
    (profileMetadata.full_name as string | undefined) ??
    claims.fullName ??
    null;
  const role =
    (profileRecord.role as string | undefined) ??
    (profileMetadata.role as string | undefined) ??
    claims.role;
  const provider =
    (profileMetadata.authProvider as string | undefined) ??
    claims.authProvider ??
    "password";
  const userMetadata: Record<string, unknown> = {
    ...profileMetadata,
    fullName,
    full_name: fullName,
    role,
    authProvider: provider,
  };

  return {
    id: (profileRecord.id as string | undefined) ?? claims.sub ?? "",
    email:
      (profileRecord.email as string | null | undefined) ??
      claims.email ??
      null,
    phone:
      (profileRecord.phone as string | null | undefined) ??
      claims.phone ??
      null,
    user_metadata: userMetadata,
    app_metadata: { providers: [provider] },
  };
}

function readSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  if (!token) return null;

  const claims = decodeClaims(token);
  if (
    !claims?.sub ||
    !claims.exp ||
    claims.exp <= Math.floor(Date.now() / 1000)
  ) {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }

  let storedProfile: Partial<AuthUser> | Record<string, unknown> = {};
  const profileJson = window.localStorage.getItem(AUTH_USER_KEY);
  if (profileJson) {
    try {
      storedProfile = JSON.parse(profileJson) as Record<string, unknown>;
    } catch {
      window.localStorage.removeItem(AUTH_USER_KEY);
    }
  }

  const user = createAuthUser(storedProfile, claims);
  if (user.id !== claims.sub) {
    return null;
  }

  return {
    access_token: token,
    token_type: "bearer",
    expires_at: claims.exp,
    user,
  };
}

function emitAuthChange(
  event: "SIGNED_IN" | "SIGNED_OUT",
  session: AuthSession | null,
) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(AUTH_CHANGE_EVENT, { detail: { event, session } }),
    );
  }
}

export function saveAuthSession(
  token: string,
  profile?: Partial<AuthUser> | Record<string, unknown>,
) {
  if (typeof window === "undefined") {
    throw new Error("Authentication sessions can only be saved in a browser.");
  }

  const claims = decodeClaims(token);
  if (
    !claims?.sub ||
    !claims.exp ||
    claims.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new Error("The backend returned an invalid or expired session.");
  }

  const user = createAuthUser(profile ?? {}, claims);
  if (user.id !== claims.sub) {
    throw new Error("The session user does not match the token subject.");
  }

  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  emitAuthChange("SIGNED_IN", readSession());
}

export async function getAuthSession(): Promise<{
  data: { session: AuthSession | null };
  error: AuthError | null;
}> {
  return {
    data: { session: readSession() },
    error: null,
  };
}

export async function getAuthUser(): Promise<{
  data: { user: AuthUser | null };
  error: AuthError | null;
}> {
  const { data } = await getAuthSession();
  return {
    data: { user: data.session?.user ?? null },
    error: null,
  };
}

export function onAuthStateChange(
  callback: (event: string, session: AuthSession | null) => void,
) {
  if (typeof window === "undefined") {
    return { data: { subscription: { unsubscribe() {} } } };
  }

  const customEventHandler = (event: Event) => {
    const detail = (event as CustomEvent<{
      event: string;
      session: AuthSession | null;
    }>).detail;
    callback(detail.event, detail.session);
  };
  const storageEventHandler = (event: StorageEvent) => {
    if (event.key !== ACCESS_TOKEN_KEY) return;
    callback(event.newValue ? "SIGNED_IN" : "SIGNED_OUT", readSession());
  };

  window.addEventListener(AUTH_CHANGE_EVENT, customEventHandler);
  window.addEventListener("storage", storageEventHandler);

  return {
    data: {
      subscription: {
        unsubscribe() {
          window.removeEventListener(AUTH_CHANGE_EVENT, customEventHandler);
          window.removeEventListener("storage", storageEventHandler);
        },
      },
    },
  };
}

export async function signOut() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
    emitAuthChange("SIGNED_OUT", null);
  }

  return { error: null };
}
