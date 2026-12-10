

const axios = require("axios");
const logger = require("../utils/logger");

// ============================================================
// CONFIGURATION
// ============================================================

const API_KEY = String(
  process.env.TWELVE_DATA_API_KEY || ""
).trim();

const BASE_URL = "https://api.twelvedata.com";

const CACHE_TTL = {
  quote: 15000,
  chart: 60000,
  search: 300000,
};

const MAX_CACHE_SIZE = 500;

const requestCache = new Map();

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 12000,
  headers: {
    Accept: "application/json",
  },
});

// ============================================================
// SYMBOL NORMALIZATION
// ============================================================

const normalizeSymbol = (symbol) => {
  const value = String(symbol || "")
    .trim()
    .toUpperCase();

  const symbolMap = {
    "GOLD/USD": "XAU/USD",
    "SILVER/USD": "XAG/USD",
    "OIL/USD": "WTI/USD",
  };

  return symbolMap[value] || value;
};

const isValidSymbol = (symbol) => {
  return (
    typeof symbol === "string" &&
    /^[A-Z0-9][A-Z0-9./_-]{0,39}$/.test(symbol)
  );
};

// ============================================================
// API KEY VALIDATION
// ============================================================

const requireApiKey = () => {
  if (!API_KEY) {
    const error = new Error(
      "Market data API key is not configured on the server."
    );

    error.status = 500;
    error.code = "MARKET_API_KEY_MISSING";

    throw error;
  }
};

// ============================================================
// CACHE HELPERS
// ============================================================

const getCached = (key) => {
  const cached = requestCache.get(key);

  if (!cached) return null;

  if (Date.now() >= cached.expiresAt) {
    requestCache.delete(key);
    return null;
  }

  return cached.data;
};

const setCached = (key, data, ttl) => {
  requestCache.set(key, {
    data,
    expiresAt: Date.now() + ttl,
  });

  // Keep the cache from growing indefinitely.
  while (requestCache.size > MAX_CACHE_SIZE) {
    const oldestKey = requestCache.keys().next().value;

    if (!oldestKey) break;

    requestCache.delete(oldestKey);
  }
};

// ============================================================
// PROVIDER ERROR RESPONSE
// ============================================================

const respondProviderError = (
  providerData,
  res,
  label,
  httpStatus = null
) => {
  const providerMessage =
    providerData?.message ||
    providerData?.error ||
    "Market data provider returned an error.";

  const providerCode = Number(providerData?.code);
  const message = String(providerMessage).toLowerCase();

  logger.error(`${label}:`, {
    message: providerMessage,
    providerCode: Number.isFinite(providerCode)
      ? providerCode
      : null,
    httpStatus,
  });

  // Provider rate limit or exhausted credits.
  if (
    httpStatus === 429 ||
    providerCode === 429 ||
    message.includes("rate limit") ||
    message.includes("credits")
  ) {
    return res.status(503).json({
      message:
        "Market data request limit reached. Please try again shortly.",
      code: "MARKET_RATE_LIMIT",
    });
  }

  // Provider authentication problems.
  if (
    httpStatus === 401 ||
    httpStatus === 403 ||
    providerCode === 401 ||
    providerCode === 403 ||
    message.includes("invalid api key") ||
    message.includes("api key")
  ) {
    return res.status(502).json({
      message:
        "Market data provider authentication failed. Please check the server API configuration.",
      code: "MARKET_PROVIDER_AUTH_ERROR",
    });
  }

  // Invalid or unsupported market symbol.
  if (
    message.includes("symbol not found") ||
    message.includes("invalid symbol") ||
    message.includes("symbol is not supported")
  ) {
    return res.status(400).json({
      message: providerMessage,
      code: "INVALID_MARKET_SYMBOL",
    });
  }

  return res.status(502).json({
    message: providerMessage,
    code: "MARKET_PROVIDER_ERROR",
  });
};

// ============================================================
// GENERAL ERROR HANDLING
// ============================================================

const handleProviderError = (error, res, label) => {
  // Local server configuration errors.
  if (error.status && error.code) {
    logger.error(`${label}:`, {
      message: error.message,
      code: error.code,
    });

    return res.status(error.status).json({
      message: error.message,
      code: error.code,
    });
  }

  // Provider returned an error inside a successful HTTP response.
  if (error.providerError) {
    return respondProviderError(
      error.providerData,
      res,
      label
    );
  }

  const providerData = error.response?.data;

  logger.error(`${label}:`, {
    message: error.message,
    status: error.response?.status || null,
    code: error.code || null,
    provider: providerData || null,
  });

  // Request timed out.
  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  ) {
    return res.status(504).json({
      message:
        "Market data provider timed out. Please try again.",
      code: "MARKET_PROVIDER_TIMEOUT",
    });
  }

  // Provider returned an HTTP error.
  if (error.response) {
    return respondProviderError(
      providerData,
      res,
      label,
      error.response.status
    );
  }

  // Network or connection failure.
  return res.status(502).json({
    message:
      "Unable to connect to the market data provider.",
    code: "MARKET_PROVIDER_UNAVAILABLE",
  });
};

// ============================================================
// PROVIDER REQUEST
// ============================================================

const fetchProvider = async (endpoint, params) => {
  requireApiKey();

  const response = await apiClient.get(endpoint, {
    params: {
      ...params,
      apikey: API_KEY,
    },
  });

  const data = response.data;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    const error = new Error(
      "Market provider returned an invalid response."
    );

    error.providerError = true;
    error.providerData = {
      message: error.message,
    };

    throw error;
  }

  const providerCode = Number(data.code);

  if (
    data.status === "error" ||
    data.status === "failed" ||
    (
      Number.isFinite(providerCode) &&
      providerCode >= 400
    )
  ) {
    const error = new Error(
      data.message || "Market provider returned an error."
    );

    error.providerError = true;
    error.providerData = data;

    throw error;
  }

  return data;
};

// ============================================================
// GET MARKET QUOTE
// GET /api/market/quotes/:symbol
// ============================================================

const getQuote = async (req, res) => {
  const originalSymbol = String(
    req.params.symbol || ""
  ).trim();

  const symbol = normalizeSymbol(originalSymbol);

  try {
    if (!isValidSymbol(symbol)) {
      return res.status(400).json({
        message: "A valid market symbol is required.",
        code: "INVALID_MARKET_SYMBOL",
      });
    }

    const cacheKey = `quote:${symbol}`;

    const cached = getCached(cacheKey);

    if (cached) {
      return res.status(200).json({
        ...cached,
        cached: true,
      });
    }

    logger.info(`Fetching market quote: ${symbol}`);

    const data = await fetchProvider("/quote", {
      symbol,
    });

    const rawPrice = data.close ?? data.price;
    const price = Number(rawPrice);

    if (
      rawPrice === undefined ||
      rawPrice === null ||
      rawPrice === "" ||
      !Number.isFinite(price)
    ) {
      return res.status(502).json({
        message:
          "Provider returned an invalid market price.",
        code: "INVALID_MARKET_PRICE",
      });
    }

    const result = {
      symbol: originalSymbol,
      providerSymbol: symbol,
      price,
      change: Number(data.change) || 0,
      changePercent:
        Number(data.percent_change) || 0,
      currency: data.currency || "USD",
      exchange: data.exchange || null,
      timestamp: data.timestamp || null,
      cached: false,
    };

    setCached(
      cacheKey,
      result,
      CACHE_TTL.quote
    );

    return res.status(200).json(result);

  } catch (error) {
    return handleProviderError(
      error,
      res,
      "MARKET QUOTE ERROR"
    );
  }
};

// ============================================================
// GET MARKET CHART
// GET /api/market/chart/:symbol
// ============================================================

const getChart = async (req, res) => {
  const originalSymbol = String(
    req.params.symbol || ""
  ).trim();

  const symbol = normalizeSymbol(originalSymbol);

  try {
    if (!isValidSymbol(symbol)) {
      return res.status(400).json({
        message: "A valid market symbol is required.",
        code: "INVALID_MARKET_SYMBOL",
      });
    }

    const requestedInterval = String(
      req.query.interval || "1h"
    ).trim().toLowerCase();

    const intervalMap = {
      "1m": "1min",
      "5m": "5min",
      "15m": "15min",
      "30m": "30min",
      "1h": "1h",
      "4h": "4h",
      "1d": "1day",
      "1day": "1day",
    };

    const interval = intervalMap[requestedInterval];

    if (!interval) {
      return res.status(400).json({
        message: "Unsupported chart interval.",
        supportedIntervals: [
          "1m",
          "5m",
          "15m",
          "30m",
          "1h",
          "4h",
          "1day",
        ],
      });
    }

    const rawOutputSize = req.query.outputsize;

    const requestedOutputSize =
      rawOutputSize === undefined
        ? 100
        : Number(rawOutputSize);

    if (
      !Number.isFinite(requestedOutputSize) ||
      requestedOutputSize < 1
    ) {
      return res.status(400).json({
        message: "Invalid chart output size.",
        code: "INVALID_OUTPUT_SIZE",
      });
    }

    const outputsize = Math.min(
      Math.max(
        Math.floor(requestedOutputSize),
        20
      ),
      500
    );

    const cacheKey =
      `chart:${symbol}:${interval}:${outputsize}`;

    const cached = getCached(cacheKey);

    if (cached) {
      return res.status(200).json({
        ...cached,
        cached: true,
      });
    }

    logger.info(
      `Fetching market chart: ${symbol}, interval=${interval}, outputsize=${outputsize}`
    );

    const data = await fetchProvider("/time_series", {
      symbol,
      interval,
      outputsize,
    });

    if (
      !Array.isArray(data.values) ||
      data.values.length === 0
    ) {
      return res.status(502).json({
        message:
          "Market provider returned no chart data.",
        code: "EMPTY_CHART_DATA",
      });
    }

    // Convert and validate every candle.
    const validCandles = data.values
      .map((item) => {
        if (
          !item ||
          !item.datetime ||
          item.open === undefined ||
          item.high === undefined ||
          item.low === undefined ||
          item.close === undefined
        ) {
          return null;
        }

        const open = Number(item.open);
        const high = Number(item.high);
        const low = Number(item.low);
        const close = Number(item.close);

        if (
          !Number.isFinite(open) ||
          !Number.isFinite(high) ||
          !Number.isFinite(low) ||
          !Number.isFinite(close)
        ) {
          return null;
        }

        if (
          high < low ||
          high < open ||
          high < close ||
          low > open ||
          low > close
        ) {
          return null;
        }

        let volume = null;

        if (
          item.volume !== undefined &&
          item.volume !== null &&
          item.volume !== ""
        ) {
          const parsedVolume = Number(item.volume);

          volume = Number.isFinite(parsedVolume)
            ? parsedVolume
            : null;
        }

        return {
          datetime: String(item.datetime),
          open,
          high,
          low,
          close,
          volume,
        };
      })
      .filter(Boolean);

    if (validCandles.length === 0) {
      return res.status(502).json({
        message:
          "Provider did not return valid OHLC candle data.",
        code: "INVALID_CHART_DATA",
      });
    }

    // Sort chronologically and remove duplicate timestamps.
    const candleMap = new Map();

    validCandles
      .sort((a, b) =>
        a.datetime.localeCompare(b.datetime)
      )
      .forEach((candle) => {
        candleMap.set(candle.datetime, candle);
      });

    const chartData = Array.from(
      candleMap.values()
    );

    const result = {
      symbol: originalSymbol,
      providerSymbol: symbol,
      interval,
      currency: data.meta?.currency || "USD",
      exchange: data.meta?.exchange || null,
      exchangeTimezone:
        data.meta?.exchange_timezone ||
        data.meta?.timezone ||
        null,
      chartData,
      cached: false,
    };

    setCached(
      cacheKey,
      result,
      CACHE_TTL.chart
    );

    return res.status(200).json(result);

  } catch (error) {
    return handleProviderError(
      error,
      res,
      "MARKET CHART ERROR"
    );
  }
};

// ============================================================
// SEARCH MARKET SECURITIES
// GET /api/market/search?query=EUR
// ============================================================

const searchSecurities = async (req, res) => {
  try {
    const query = String(
      req.query.query || ""
    ).trim();

    if (!query) {
      return res.status(400).json({
        message: "Search query is required.",
      });
    }

    if (query.length > 100) {
      return res.status(400).json({
        message: "Search query is too long.",
      });
    }

    const cacheKey =
      `search:${query.toUpperCase()}`;

    const cached = getCached(cacheKey);

    if (cached) {
      return res.status(200).json({
        ...cached,
        cached: true,
      });
    }

    logger.info(`Searching securities: ${query}`);

    const data = await fetchProvider(
      "/symbol_search",
      {
        symbol: query,
      }
    );

    const results = Array.isArray(data.data)
      ? data.data.map((item) => ({
          symbol: item.symbol || null,
          instrumentName:
            item.instrument_name || null,
          exchange: item.exchange || null,
          micCode: item.mic_code || null,
          exchangeTimezone:
            item.exchange_timezone || null,
          instrumentType:
            item.instrument_type || null,
        }))
      : [];

    const result = {
      results,
      cached: false,
    };

    setCached(
      cacheKey,
      result,
      CACHE_TTL.search
    );

    return res.status(200).json(result);

  } catch (error) {
    return handleProviderError(
      error,
      res,
      "MARKET SEARCH ERROR"
    );
  }
};

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  getQuote,
  getChart,
  searchSecurities,
};
