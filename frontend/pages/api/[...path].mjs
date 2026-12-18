import { handleApi } from "../../../backend/dist/handler.js";

// Express membaca sendiri JSON dan stream multipart untuk foto produk.
export const config = { api: { bodyParser: false, externalResolver: true } };

export default handleApi;
