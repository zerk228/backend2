import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

/* WEATHER */
app.get("/api/weather", async (req, res) => {
  try {
    const city = req.query.city?.trim();
    if (!city) return res.status(400).json({ error: "city required" });

    const url =
      `https://api.openweathermap.org/data/2.5/weather` +
      `?q=${encodeURIComponent(city)}` +
      `&appid=${process.env.OPENWEATHER_API_KEY}` +
      `&units=metric`;

    const data = await fetchJson(url);

    const result = {
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      description: data.weather[0].description,
      coordinates: {
        lat: data.coord.lat,
        lon: data.coord.lon,
      },
      windSpeed: data.wind.speed,
      countryCode: data.sys.country,
      rainLast3h: data.rain?.["3h"] || 0,
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* NEWS NewsAPI */
app.get("/api/news", async (req, res) => {
  try {
    const country = req.query.country?.toLowerCase();
    if (!country) {
      return res.status(400).json({ error: "country required" });
    }

    const url =
      `https://newsapi.org/v2/top-headlines` +
      `?country=${country}` +
      `&pageSize=5` +
      `&apiKey=${process.env.NEWS_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== "ok") {
      return res.status(500).json({ error: data.message });
    }

    res.json({
      articles: data.articles.map((a) => ({
        title: a.title,
        source: a.source.name,
        url: a.url,
        publishedAt: a.publishedAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* CURRENCY */
const countryCurrency = {
  KZ: "KZT",
  US: "USD",
  RU: "RUB",
  EU: "EUR",
  GB: "GBP",
  TR: "TRY",
};

app.get("/api/currency", async (req, res) => {
  try {
    const countryCode = req.query.countryCode?.toUpperCase();
    const to = (req.query.to || "USD").toUpperCase();
    const amount = Number(req.query.amount || 1);

    if (!countryCode || !countryCurrency[countryCode]) {
      return res.status(400).json({ error: "unsupported country" });
    }

    const from = countryCurrency[countryCode];

    const url =
      `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGERATE_API_KEY}` +
      `/latest/${from}`;

    const data = await fetchJson(url);

    const rate = data.conversion_rates[to];
    if (!rate) return res.status(400).json({ error: "rate not found" });

    res.json({
      from,
      to,
      amount,
      rate,
      converted: amount * rate,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
