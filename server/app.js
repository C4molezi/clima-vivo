import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logger } from "./logger.js";
import { OpenWeatherError, requestOpenWeather } from "./openweather.js";
import { normalizeCity, parseCoordinates, ValidationError } from "./validation.js";

const app = express();
const PUBLIC_DIR = fileURLToPath(new URL("../src/", import.meta.url));
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const rateLimitBuckets = new Map();

app.disable("x-powered-by");

app.use((req, res, next) => {
  const startedAt = process.hrtime.bigint();

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(self)");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    logger.info("http_request", {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: Math.round(durationMs)
    });
  });

  next();
});

function apiRateLimiter(req, res, next) {
  const now = Date.now();
  const clientKey = req.ip || req.socket.remoteAddress || "unknown";
  let bucket = rateLimitBuckets.get(clientKey);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitBuckets.set(clientKey, bucket);
  }

  bucket.count += 1;

  res.setHeader("RateLimit-Limit", RATE_LIMIT_MAX_REQUESTS);
  res.setHeader("RateLimit-Remaining", Math.max(0, RATE_LIMIT_MAX_REQUESTS - bucket.count));
  res.setHeader("RateLimit-Reset", Math.ceil(bucket.resetAt / 1000));

  if (bucket.count > RATE_LIMIT_MAX_REQUESTS) {
    res.setHeader("Retry-After", Math.ceil((bucket.resetAt - now) / 1000));
    return res.status(429).json({
      error: {
        code: "LOCAL_RATE_LIMIT",
        message: "Muitas consultas em sequência. Aguarde um minuto e tente novamente."
      }
    });
  }

  if (rateLimitBuckets.size > 2_000) {
    for (const [key, value] of rateLimitBuckets) {
      if (now >= value.resetAt) rateLimitBuckets.delete(key);
    }
  }

  return next();
}

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function getCoordinates(query) {
  const coordinates = parseCoordinates(query);

  if (!coordinates) {
    throw new ValidationError(
      "Informe latitude e longitude válidas.",
      "INVALID_COORDINATES"
    );
  }

  return coordinates;
}

app.use("/api", apiRateLimiter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/geocode", asyncRoute(async (req, res) => {
  const city = normalizeCity(req.query.city);

  if (!city) {
    throw new ValidationError(
      "Informe o nome de uma cidade com até 100 caracteres.",
      "INVALID_CITY"
    );
  }

  const results = await requestOpenWeather("/geo/1.0/direct", {
    q: city,
    limit: 5
  });

  if (!Array.isArray(results)) {
    throw new OpenWeatherError(
      502,
      "UPSTREAM_INVALID_RESPONSE",
      "A pesquisa geográfica retornou dados inválidos."
    );
  }

  res.setHeader("Cache-Control", "no-store");
  res.json(results);
}));

app.get("/api/weather", asyncRoute(async (req, res) => {
  const { lat, lon } = getCoordinates(req.query);
  const weather = await requestOpenWeather("/data/2.5/weather", {
    lat,
    lon,
    units: "metric",
    lang: "pt_br"
  });

  res.setHeader("Cache-Control", "no-store");
  res.json(weather);
}));

app.get("/api/forecast", asyncRoute(async (req, res) => {
  const { lat, lon } = getCoordinates(req.query);
  const forecast = await requestOpenWeather("/data/2.5/forecast", {
    lat,
    lon,
    units: "metric",
    lang: "pt_br"
  });

  res.setHeader("Cache-Control", "no-store");
  res.json(forecast);
}));

app.get("/api/air-quality", asyncRoute(async (req, res) => {
  const { lat, lon } = getCoordinates(req.query);
  const airQuality = await requestOpenWeather("/data/2.5/air_pollution", {
    lat,
    lon
  });

  res.setHeader("Cache-Control", "no-store");
  res.json(airQuality);
}));

app.use("/api", (req, res) => {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "Endpoint não encontrado."
    }
  });
});

app.use(express.static(path.resolve(PUBLIC_DIR), {
  dotfiles: "ignore",
  fallthrough: true,
  maxAge: process.env.NODE_ENV === "production" ? "1h" : 0
}));

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Recurso não encontrado."
    }
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const statusCode = error.statusCode || 500;
  const code = error.code || "INTERNAL_SERVER_ERROR";
  const knownError = error instanceof OpenWeatherError || error instanceof ValidationError;
  const message = knownError
    ? error.message
    : "Ocorreu um erro interno. Tente novamente mais tarde.";

  if (statusCode >= 500) {
    logger.error("request_failed", {
      method: req.method,
      path: req.path,
      code,
      message: error.message
    });
  }

  res.status(statusCode).json({
    error: {
      code,
      message
    }
  });
});

export { app };
