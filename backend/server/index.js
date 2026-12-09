const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const API_KEY = process.env.TWELVE_DATA_API_KEY;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
}));

app.use(express.json());

const BASE_URL = "https://api.twelvedata.com";

const MARKETS = [
  { symbol: "BTC/USD", name: "Bitcoin", category: "Crypto" },
  { symbol: "ETH/USD", name: "Ethereum", category: "Crypto" },
  { symbol: "EUR/USD", name: "Euro / US Dollar", category: "Forex" },
  { symbol: "GBP/USD", name: "British Pound / US Dollar", category: "Forex" },
  { symbol: "AAPL", name: "Apple", category: "Stocks" },
  { symbol: "MSFT", name: "Microsoft", category: "Stocks" },
  { symbol: "NVDA", name: "NVIDIA", category: "Stocks" },
];

// Restrict symbols and intervals to known values.
// Add more instruments here when you want to support them.
const ALLOWED_SYMBOLS = new Set(MARKETS.map((item) => item.symbol));
const ALLOWED_INTERVALS = new Set([
  "1min",
  "5min",
  "15min",
  "30min",
  "1h",
  "4h",
  "1day",
  "1week",
]);

// Small in-memory cache to reduce API calls.
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);

  if (!entry || entry.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

function setCached(key, data, ttlMs = 30_000) {
  cache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

async function twelveData(endpoint, params) {
  if (!API_KEY) {
    throw new Error("The server is missing TWELVE_DATA_API_KEY.");
  }

  const url = new URL(`${BASE_URL}/${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  // Keep the API key on the server.
  url.searchParams.set("apikey", API_KEY);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Market provider returned HTTP ${response.status}.`);
  }

  const data = await response.json();

  if (data.status === "error" || data.code >= 400) {
    throw new Error(data.message || "Market data provider error.");
  }

  return data;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// Market overview used by the homepage.
app.get("/public/market-summary", async (req, res) => {
  try {
    const cached = getCached("market-summary");

    if (cached) {
      return res.json(cached);
    }

    const markets = await Promise.all(
      MARKETS.map(async (market) => {
        try {
          const quote = await twelveData("quote", {
            symbol: market.symbol,
          });

          const price = toNumber(quote.close ?? quote.price);
          const change = toNumber(
            quote.percent_change ?? quote.change_percent
          );

          return {
            ...market,
            price,
            change,
            currency: quote.currency || null,
            timestamp: quote.timestamp || null,
            available: price !== null,
          };
        } catch (error) {
          return {
            ...market,
            price: null,
            change: null,
            available: false,
            error: error.message,
          };
        }
      })
    );

    const result = {
      markets,
      source: "Twelve Data",
      updatedAt: new Date().toISOString(),
    };

    setCached("market-summary", result, 30_000);

    res.json(result);
  } catch (error) {
    res.status(502).json({
      error: "Unable to retrieve market data.",
      message: error.message,
    });
  }
});

// Historical chart data.
app.get("/public/market-history", async (req, res) => {
  try {
    const symbol = String(req.query.symbol || "BTC/USD").toUpperCase();
    const interval = String(req.query.interval || "1h");
    const requestedSize = Number(req.query.outputsize || 100);

    if (!ALLOWED_SYMBOLS.has(symbol)) {
      return res.status(400).json({
        error: "Unsupported market symbol.",
      });
    }

    if (!ALLOWED_INTERVALS.has(interval)) {
      return res.status(400).json({
        error: "Unsupported chart interval.",
      });
    }

    const outputsize = Math.min(
      Math.max(Number.isFinite(requestedSize) ? requestedSize : 100, 10),
      500
    );

    const cacheKey = `history:${symbol}:${interval}:${outputsize}`;
    const cached = getCached(cacheKey);

    if (cached) {
      return res.json(cached);
    }

    const result = await twelveData("time_series", {
      symbol,
      interval,
      outputsize,
      order: "ASC",
      timezone: "UTC",
    });

    if (!Array.isArray(result.values)) {
      throw new Error("The provider returned no historical price data.");
    }

    const values = result.values
      .map((item) => ({
        datetime: item.datetime,
        open: toNumber(item.open),
        high: toNumber(item.high),
        low: toNumber(item.low),
        close: toNumber(item.close),
        volume: toNumber(item.volume),
      }))
      .filter((item) => item.close !== null);

    const responseData = {
      symbol,
      interval,
      meta: result.meta || {},
      values,
      hasVolume: values.some((item) => item.volume !== null),
      source: "Twelve Data",
      updatedAt: new Date().toISOString(),
    };

    setCached(cacheKey, responseData, 30_000);

    res.json(responseData);
  } catch (error) {
    res.status(502).json({
      error: "Unable to retrieve historical market data.",
      message: error.message,
    });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Market API running on http://localhost:${PORT}`);
});