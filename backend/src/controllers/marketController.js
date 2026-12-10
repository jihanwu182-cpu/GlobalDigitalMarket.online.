
const axios = require('axios');
const logger = require('../utils/logger');

const API_KEY = process.env.TWELVE_DATA_API_KEY;
const BASE_URL = 'https://api.twelvedata.com';

// ============================================================
// CONFIGURATION
// ============================================================

const CACHE_TTL = {
  quote: 15000,
  chart: 60000,
  search: 300000,
};

const requestCache = new Map();

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 12000,
  headers: {
    Accept: 'application/json',
  },
});

// ============================================================
// SYMBOL NORMALIZATION
// ============================================================

const normalizeSymbol = (symbol) => {
  const value = String(symbol || '')
    .trim()
    .toUpperCase();

  const symbolMap = {
    'GOLD/USD': 'XAU/USD',
    'SILVER/USD': 'XAG/USD',
    'OIL/USD': 'WTI/USD',
  };

  return symbolMap[value] || value;
};

// ============================================================
// API KEY VALIDATION
// ============================================================

const requireApiKey = () => {
  if (!API_KEY) {
    const error = new Error(
      'Market data API key is not configured.'
    );

    error.status = 500;
    error.code = 'MARKET_API_KEY_MISSING';

    throw error;
  }
};

// ============================================================
// CACHE HELPERS
// ============================================================

const getCached = (key) => {
  const cached = requestCache.get(key);

  if (!cached) return null;

  if (Date.now() > cached.expiresAt) {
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

  // Prevent unlimited cache growth.
  if (requestCache.size > 500) {
    const firstKey = requestCache.keys().next().value;

    if (firstKey) {
      requestCache.delete(firstKey);
    }
  }
};

// ============================================================
// ERROR HANDLING
// ============================================================

const handleProviderError = (error, res, label) => {
  const providerData = error.response?.data;

  logger.error(`${label}:`, {
    message: error.message,
    status: error.response?.status,
    provider: providerData || null,
    code: error.code || null,
  });

  if (
    error.code === 'ECONNABORTED' ||
    error.code === 'ETIMEDOUT'
  ) {
    return res.status(504).json({
      message: 'Market data provider timed out. Please try again.',
      code: 'MARKET_PROVIDER_TIMEOUT',
    });
  }

  if (!error.response) {
    return res.status(502).json({
      message: 'Unable to connect to the market data provider.',
      code: 'MARKET_PROVIDER_UNAVAILABLE',
    });
  }

  if (error.response.status === 429) {
    return res.status(503).json({
      message: 'Market data request limit reached. Please try again shortly.',
      code: 'MARKET_RATE_LIMIT',
    });
  }

  return res.status(502).json({
    message:
      providerData?.message ||
      'Market data provider returned an error.',
    code: 'MARKET_PROVIDER_ERROR',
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
    data?.status === 'error' ||
    data?.code >= 400 ||
    data?.status === 'failed'
  ) {
    const error = new Error(
      data.message || 'Market provider returned an error.'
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
  const originalSymbol = req.params.symbol;
  const symbol = normalizeSymbol(originalSymbol);

  const cacheKey = `quote:${symbol}`;

  try {
    if (!symbol) {
      return res.status(400).json({
        message: 'A valid market symbol is required.',
      });
    }

    const cached = getCached(cacheKey);

    if (cached) {
      return res.status(200).json({
        ...cached,
        cached: true,
      });
    }

    logger.info(`Fetching market quote: ${symbol}`);

    const data = await fetchProvider('/quote', {
      symbol,
    });

    const price = Number(data.close || data.price);

    if (!Number.isFinite(price)) {
      return res.status(502).json({
        message: 'Provider returned an invalid market price.',
      });
    }

    const result = {
      symbol: originalSymbol,
      providerSymbol: symbol,
      price,
      change: Number(data.change) || 0,
      changePercent: Number(data.percent_change) || 0,
      currency: data.currency || 'USD',
      exchange: data.exchange || null,
      timestamp: data.timestamp || null,
      cached: false,
    };

    setCached(cacheKey, result, CACHE_TTL.quote);

    return res.status(200).json(result);

  } catch (error) {
    if (error.providerError) {
      logger.error('QUOTE PROVIDER ERROR:', error.providerData);

      return res.status(502).json({
        message:
          error.providerData?.message ||
          'Unable to retrieve this market quote.',
        code: 'QUOTE_PROVIDER_ERROR',
      });
    }

    return handleProviderError(
      error,
      res,
      'MARKET QUOTE ERROR'
    );
  }
};

// ============================================================
// GET MARKET CHART
// GET /api/market/chart/:symbol
// ============================================================

const getChart = async (req, res) => {
  const originalSymbol = req.params.symbol;
  const symbol = normalizeSymbol(originalSymbol);

  try {
    if (!symbol) {
      return res.status(400).json({
        message: 'A valid market symbol is required.',
      });
    }

    const requestedInterval = String(
      req.query.interval || '1h'
    ).toLowerCase();

    const requestedOutputSize = Number(
      req.query.outputsize || 100
    );

    const intervalMap = {
      '1m': '1min',
      '5m': '5min',
      '15m': '15min',
      '30m': '30min',
      '1h': '1h',
      '4h': '4h',
      '1d': '1day',
      '1day': '1day',
    };

    const interval = intervalMap[requestedInterval];

    if (!interval) {
      return res.status(400).json({
        message: 'Unsupported chart interval.',
        supportedIntervals: Object.keys(intervalMap),
      });
    }

    const outputsize = Math.min(
      Math.max(
        Number.isFinite(requestedOutputSize)
          ? Math.floor(requestedOutputSize)
          : 100,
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

    const data = await fetchProvider('/time_series', {
      symbol,
      interval,
      outputsize,
    });

    if (
      !Array.isArray(data.values) ||
      data.values.length === 0
    ) {
      return res.status(502).json({
        message: 'Market provider returned no chart data.',
        code: 'EMPTY_CHART_DATA',
      });
    }

    const chartData = data.values
      .map((item) => ({
        datetime: item.datetime,
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
        volume:
          item.volume !== undefined &&
          item.volume !== null
            ? Number(item.volume)
            : null,
      }))
      .filter((item) => {
        return (
          item.datetime &&
          Number.isFinite(item.open) &&
          Number.isFinite(item.high) &&
          Number.isFinite(item.low) &&
          Number.isFinite(item.close)
        );
      })
      .reverse();

    if (chartData.length === 0) {
      return res.status(502).json({
        message: 'No valid chart points were returned.',
        code: 'INVALID_CHART_DATA',
      });
    }

    const result = {
      symbol: originalSymbol,
      providerSymbol: symbol,
      interval,
      currency: data.meta?.currency || 'USD',
      exchange: data.meta?.exchange || null,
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
    if (error.providerError) {
      logger.error('CHART PROVIDER ERROR:', error.providerData);

      return res.status(502).json({
        message:
          error.providerData?.message ||
          'Unable to retrieve market chart data.',
        code: 'CHART_PROVIDER_ERROR',
      });
    }

    return handleProviderError(
      error,
      res,
      'MARKET CHART ERROR'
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
      req.query.query || ''
    ).trim();

    if (!query) {
      return res.status(400).json({
        message: 'Search query is required.',
      });
    }

    if (query.length > 100) {
      return res.status(400).json({
        message: 'Search query is too long.',
      });
    }

    const cacheKey = `search:${query.toUpperCase()}`;

    const cached = getCached(cacheKey);

    if (cached) {
      return res.status(200).json({
        ...cached,
        cached: true,
      });
    }

    logger.info(`Searching securities: ${query}`);

    const data = await fetchProvider('/symbol_search', {
      symbol: query,
    });

    const results = Array.isArray(data.data)
      ? data.data.map((item) => ({
          symbol: item.symbol,
          instrumentName: item.instrument_name,
          exchange: item.exchange,
          micCode: item.mic_code,
          exchangeTimezone: item.exchange_timezone,
          instrumentType: item.instrument_type,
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
    if (error.providerError) {
      logger.error('SEARCH PROVIDER ERROR:', error.providerData);

      return res.status(502).json({
        message:
          error.providerData?.message ||
          'Market security search failed.',
        code: 'SEARCH_PROVIDER_ERROR',
      });
    }

    return handleProviderError(
      error,
      res,
      'MARKET SEARCH ERROR'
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
