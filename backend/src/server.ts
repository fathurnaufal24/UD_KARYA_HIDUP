import { app } from "./app.js";
import { config } from "./config.js";

app.listen(config.port, () => {
  console.log(`Backend UD Karya Hidup berjalan di http://localhost:${config.port}`);
});
