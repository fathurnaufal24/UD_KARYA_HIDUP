// Netlify membungkus Express sebagai Lambda. URL asli tetap /api/*.
import { handleApi } from "../../../backend/dist/handler.js";

export const handler = handleApi;
