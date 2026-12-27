
import "dotenv/config";
import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENWEATHER_API_KEY;

if (!API_KEY) {
    throw new Error("OPENWEATHER_API_KEY não configurada.");
}

app.use(express.static("src"));

async function getJson(url) {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Erro na API.");
    }

    return data;
}

// Pesquisa a cidade e retorna suas coordenadas.
app.get("/api/geocode", async (req, res) => {
    try {
        const city = req.query.city?.trim();

        if (!city || city.length > 100) {
            return res.status(400).json({
                error: "Informe uma cidade válida."
            });
        }

        const url = new URL(
            "https://api.openweathermap.org/geo/1.0/direct"
        );

        url.search = new URLSearchParams({
            q: city,
            limit: "5",
            appid: API_KEY
        });

        const results = await getJson(url);

        res.json(results);
    } catch (error) {
        res.status(502).json({
            error: error.message
        });
    }
});

// Consulta o clima atual pelas coordenadas.
app.get("/api/weather", async (req, res) => {
    try {
        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return res.status(400).json({
                error: "Coordenadas inválidas."
            });
        }

        const url = new URL(
            "https://api.openweathermap.org/data/2.5/weather"
        );

        url.search = new URLSearchParams({
            lat: String(lat),
            lon: String(lon),
            appid: API_KEY,
            units: "metric",
            lang: "pt_br"
        });

        const weather = await getJson(url);

        res.json(weather);
    } catch (error) {
        res.status(502).json({
            error: error.message
        });
    }
});


app.get("/api/forecast", async (req, res) => {
    try {
        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return res.status(400).json({
                error: "Coordenadas inválidas."
            });
        }

        const url = new URL(
            "https://api.openweathermap.org/data/2.5/forecast"
        );

        url.search = new URLSearchParams({
            lat: String(lat),
            lon: String(lon),
            appid: API_KEY,
            units: "metric",
            lang: "pt_br"
        });

        const forecast = await getJson(url);

        res.json(forecast);
    } catch (error) {
        res.status(502).json({
            error: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor disponível em http://localhost:${PORT}`);
});
