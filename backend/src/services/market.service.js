
const axios = require("axios");

const BASE_URL =
  process.env.TWELVE_DATA_BASE_URL ||
  "https://api.twelvedata.com";

const API_KEY = process.env.TWELVE_DATA_API_KEY;

const instruments = [
  { symbol: "BTC/USD", name: "Bitcoin", category: "Crypto" },
  { symbol: "ETH/USD", name: "Ethereum", category: "Crypto" },
  { symbol: "SOL/USD", name: "Solana", category: "Crypto" },
  { symbol: "EUR/USD", name: "Euro / US Dollar", category: "Forex" },
  { symbol: "GBP/USD", name: "British Pound / US Dollar", category: "Forex" },
  { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", category: "Forex" },
  { symbol: "AAPL", name: "Apple", category: "Stocks" },
  { symbol: "MSFT", name: "Microsoft", category: "Stocks" },
  { symbol: "NVDA", name: "NVIDIA", category: "Stocks" },
  { symbol: "TSLA", name: "Tesla", category: "Stocks" }
];

const intervals = [
  "1min", "5min", "15min", "30min",
  "1h", "4h", "1day", "1week"
];

const cache = new Map();

function getCache(key) {
  const item = cache.get(key);

  if (!item || item.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }

  return item.data;
}

function setCache(key, data, duration = 30000) {
  cache.set(key, {
    data,
    expiresAt: Date.now() + duration
  });
}

function numberOrNull(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

async function request(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error("Missing TWELVE_DATA_API_KEY.");
  }

  const response = await axios.get(
    `${BASE_URL}/${endpoint}`,
    {
      params: {
        ...params,
        apikey: API_KEY
      },
      timeout: 15000
    }
  );

  const result = response.data;

  if (
    result.status === "error" ||
    (result.code && result.code >= 400)
  ) {
    throw new Error(
      result.message || "Market provider error"
    );
  }

  return result;
}

async function getMarketSummary() {
  const cached = getCache("market-summary");

  if (cached) return cached;

  const markets = await Promise.all(
    instruments.map(async instrument => {
      try {
        const quote = await request("quote", {
          symbol: instrument.symbol
        });

        const price = numberOrNull(
          quote.close ?? quote.price
        );

        return {
          ...instrument,
          price,
          change: numberOrNull(
            quote.percent_change ?? quote.change_percent
          ),
          timestamp: quote.timestamp || null,
          available: price !== null
        };
      } catch (error) {
        return {
          ...instrument,
          price: null,
          change: null,
          available: false,
          error: error.message
        };
      }
    })
  );

  const result = {
    markets,
    source: "Twelve Data",
    updatedAt: new Date().toISOString()
  };

  setCache("market-summary", result);

  return result;
}

async function getMarketHistory({
  symbol,
  interval = "1h",
  outputsize = 100
}) {
  if (!instruments.some(item => item.symbol === symbol)) {
    throw new Error("Unsupported market symbol.");
  }

  if (!intervals.includes(interval)) {
    throw new Error("Unsupported chart interval.");
  }

  const count = Math.min(
    Math.max(Number(outputsize) || 100, 10),
    500
  );

  const key = `history:${symbol}:${interval}:${count}`;
  const cached = getCache(key);

  if (cached) return cached;

  const result = await request("time_series", {
    symbol,
    interval,
    outputsize: count,
    order: "ASC",
    timezone: "UTC"
  });

  if (!Array.isArray(result.values)) {
    throw new Error("No historical data available.");
  }

  const values = result.values
    .map(item => ({
      datetime: item.datetime,
      open: numberOrNull(item.open),
      high: numberOrNull(item.high),
      low: numberOrNull(item.low),
      close: numberOrNull(item.close),
      volume: numberOrNull(item.volume)
    }))
    .filter(item => item.close !== null);

  const response = {
    symbol,
    interval,
    values,
    hasVolume: values.some(item => item.volume !== null),
    source: "Twelve Data",
    updatedAt: new Date().toISOString()
  };

  setCache(key, response);

  return response;
}

module.exports = {
  instruments,
  getMarketSummary,
  getMarketHistory
};
