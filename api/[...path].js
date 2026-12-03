import app from "../server/app.js";

// Vercel Serverless catch-all entry point forwarding all /api/* requests to Express
export default function handler(req, res) {
  return app(req, res);
}
