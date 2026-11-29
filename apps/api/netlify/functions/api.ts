import serverless from "serverless-http";
import app from "../../src/index";

// Netlify forwards rewritten /health, /v1/*, and /feedback requests here.
export const handler = serverless(app);
