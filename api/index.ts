// Vercel serverless entry: serves every /api/* route with the same Express app used locally.
import { createApi } from '../server/api.js';

export default createApi();
