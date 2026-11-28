import { handleRequest } from "../server/app.js";

// vercel.json rewrites every /api/* request here and passes the original path as __path.
export default function handler(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const original = url.searchParams.get("__path");
  return handleRequest(request, response, original ? `/api/${original}` : undefined);
}
