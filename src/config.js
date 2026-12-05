// Backend base URL. Override locally with VITE_API_URL in a .env.local file,
// e.g. VITE_API_URL=http://localhost:8000
export const API_URL = (import.meta.env.VITE_API_URL || "https://sarnia.vercel.app").replace(/\/$/, "");
