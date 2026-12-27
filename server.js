import "dotenv/config";
import { app } from "./server/app.js";
import { logger } from "./server/logger.js";

const PORT = Number(process.env.PORT || 3000);

if (!process.env.OPENWEATHER_API_KEY?.trim()) {
  logger.error("startup_failed", {
    message: "A variável OPENWEATHER_API_KEY não foi configurada."
  });
  process.exit(1);
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65_535) {
  logger.error("startup_failed", {
    message: "A variável PORT precisa ser um número entre 1 e 65535."
  });
  process.exit(1);
}

app.listen(PORT, () => {
  logger.info("server_started", {
    port: PORT,
    environment: process.env.NODE_ENV || "development"
  });
});
