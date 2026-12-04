import app from "../server/app.js";

// Vercel Serverless entry point handling all /api/* routes via vercel.json rewrite
export default function handler(req, res) {
  return app(req, res);
}
