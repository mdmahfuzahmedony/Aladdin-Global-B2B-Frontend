export function getApiUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "https://aladdin-global-b2-b-backend.vercel.app"
  ).replace(/\/+$/, "");
}
