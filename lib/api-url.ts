export function getApiUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.aladdinglobalb2b.com"
  ).replace(/\/+$/, "");
}

export const GOOGLE_AUTH_URL = `${getApiUrl()}/api/google`;

export function getGoogleAuthUrl(): string {
  const base = `${getApiUrl()}/api/google`;
  if (typeof window === "undefined") return base;
  return `${base}?origin=${encodeURIComponent(window.location.origin)}`;
}
