
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";

import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type Time,
} from "lightweight-charts";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL ||
  "https://globalmarket-com.onrender.com/api"
).replace(/\/$/, "");

interface ChartPoint {
  datetime: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number | null;
}

interface ChartResponse {
  symbol: string;
  providerSymbol: string;
  interval: string;
  currency?: string;
  exchange?: string | null;
  chartData: ChartPoint[];
}

interface Candle {
  time: Time;
  open: number;
  high: number;
  low: number;
  close: number;
}

const instruments = [
  { symbol: "BTC/USD", label: "Bitcoin" },
  { symbol: "ETH/USD", label: "Ethereum" },
  { symbol: "EUR/USD", label: "EUR/USD" },
  { symbol: "GBP/USD", label: "GBP/USD" },
  { symbol: "AAPL", label: "Apple" },
  { symbol: "MSFT", label: "Microsoft" },
  { symbol: "XAU/USD", label: "Gold" },
  { symbol: "XAG/USD", label: "Silver" },
  { symbol: "WTI/USD", label: "Oil" },
];

const intervals = [
  { value: "1m", label: "1M" },
  { value: "5m", label: "5M" },
  { value: "15m", label: "15M" },
  { value: "30m", label: "30M" },
  { value: "1h", label: "1H" },
  { value: "4h", label: "4H" },
  { value: "1day", label: "1D" },
];

const toChartTime = (datetime: string): Time | null => {
  if (!datetime) return null;

  const normalized = datetime.trim().replace(" ", "T");
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(normalized);

  // Twelve Data timestamps without an offset are treated as UTC.
  const parsed = new Date(
    hasTimezone ? normalized : `${normalized}Z`
  );

  if (Number.isNaN(parsed.getTime())) return null;

  return Math.floor(parsed.getTime() / 1000) as Time;
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 6,
  }).format(value);

const TradingChart: React.FC = () => {
  const [symbol, setSymbol] = useState("BTC/USD");
  const [interval, setInterval] = useState("1h");
  const [data, setData] = useState<ChartPoint[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const candleSeriesRef = useRef<any>(null);
  const hasFittedContentRef = useRef(false);

  const candleData = useMemo<Candle[]>(() => {
    return data
      .map((point) => {
        const time = toChartTime(point.datetime);

        const values = [
          point.open,
          point.high,
          point.low,
          point.close,
        ];

        if (
          time === null ||
          !values.every((value) => Number.isFinite(Number(value)))
        ) {
          return null;
        }

        const open = Number(point.open);
        const high = Number(point.high);
        const low = Number(point.low);
        const close = Number(point.close);

        if (
          high < low ||
          high < Math.max(open, close) ||
          low > Math.min(open, close)
        ) {
          return null;
        }

        return { time, open, high, low, close };
      })
      .filter((item): item is Candle => item !== null)
      .sort((a, b) => Number(a.time) - Number(b.time))
      .filter(
        (item, index, array) =>
          index === 0 ||
          Number(item.time) !== Number(array[index - 1].time)
      );
  }, [data]);

  const latestPrice =
    candleData.length > 0
      ? candleData[candleData.length - 1].close
      : null;

  const firstPrice =
    candleData.length > 0 ? candleData[0].close : null;

  const percentageChange =
    latestPrice !== null &&
    firstPrice !== null &&
    firstPrice !== 0
      ? ((latestPrice - firstPrice) / firstPrice) * 100
      : null;

  // Load chart data from the production backend.
  useEffect(() => {
    const controller = new AbortController();
    let firstLoad = true;

    hasFittedContentRef.current = false;
    setData([]);
    setError("");
    setLoading(true);

    const loadChart = async () => {
      try {
        const url =
          `${API_BASE_URL}/market/chart/${encodeURIComponent(symbol)}` +
          `?interval=${encodeURIComponent(interval)}&outputsize=100`;

        const response = await fetch(url, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              result.error ||
              `Market API returned status ${response.status}.`
          );
        }

        const chartResponse = result as ChartResponse;

        if (
          !Array.isArray(chartResponse.chartData) ||
          chartResponse.chartData.length === 0
        ) {
          throw new Error(
            "No historical market data is available for this instrument."
          );
        }

        setData(chartResponse.chartData);
        setCurrency(chartResponse.currency || "USD");
        setLastUpdated(new Date().toLocaleTimeString());
        setError("");
      } catch (err: unknown) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Market chart could not be loaded."
        );
      } finally {
        if (!controller.signal.aborted && firstLoad) {
          firstLoad = false;
          setLoading(false);
        }
      }
    };

    loadChart();

    const refreshTimer = window.setInterval(loadChart, 60000);

    return () => {
      controller.abort();
      window.clearInterval(refreshTimer);
    };
  }, [symbol, interval]);

  // Create the chart while its container is already mounted.
  useEffect(() => {
    const container = chartContainerRef.current;

    if (!container) return;

    const chart = createChart(container, {
      width: Math.max(container.clientWidth, 300),
      height: 350,

      layout: {
        background: {
          type: ColorType.Solid,
          color: "#FFFFFF",
        },
        textColor: "#627D98",
        fontFamily: "Arial, sans-serif",
      },

      grid: {
        vertLines: { color: "#F0F3F6" },
        horzLines: { color: "#F0F3F6" },
      },

      crosshair: {
        mode: CrosshairMode.Normal,
      },

      rightPriceScale: {
        borderColor: "#E2E8F0",
        scaleMargins: {
          top: 0.12,
          bottom: 0.12,
        },
      },

      timeScale: {
        borderColor: "#E2E8F0",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5,
        barSpacing: 8,
      },

      localization: {
        priceFormatter: formatPrice,
      },

      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },

      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#16A36A",
      downColor: "#E05252",
      borderUpColor: "#16A36A",
      borderDownColor: "#E05252",
      wickUpColor: "#16A36A",
      wickDownColor: "#E05252",
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (!entry) return;

      const width = Math.floor(entry.contentRect.width);

      if (width > 0) {
        chart.applyOptions({ width });
      }
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();

      chartRef.current = null;
      candleSeriesRef.current = null;
    };
  }, []);

  // Update candles without resetting the user's zoom on every refresh.
  useEffect(() => {
    const series = candleSeriesRef.current;
    const chart = chartRef.current;

    if (!series || !chart || candleData.length === 0) return;

    series.setData(candleData);

    if (!hasFittedContentRef.current) {
      chart.timeScale().fitContent();
      hasFittedContentRef.current = true;
    }
  }, [candleData]);

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        border: "1px solid #E2E8F0",
        borderRadius: 3,
        overflow: "hidden",
        background: "#FFFFFF",
      }}
    >
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", sm: "center" }}
          spacing={2}
          mb={3}
        >
          <Box>
            <Typography fontWeight={800} fontSize={18} color="#102A43">
              Live Market Chart
            </Typography>

            <Typography fontSize={12} color="#627D98">
              Real market prices supplied by Twelve Data
            </Typography>
          </Box>

          <FormControl size="small" sx={{ minWidth: 145 }}>
            <Select
              value={symbol}
              onChange={(event) => setSymbol(event.target.value)}
              aria-label="Select market instrument"
            >
              {instruments.map((item) => (
                <MenuItem key={item.symbol} value={item.symbol}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
          mb={2}
        >
          {intervals.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              clickable
              onClick={() => setInterval(item.value)}
              color={interval === item.value ? "primary" : "default"}
              variant={interval === item.value ? "filled" : "outlined"}
              sx={{
                fontWeight: 700,
                borderRadius: 1.5,
                minWidth: 48,
              }}
            />
          ))}
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
          mb={2}
        >
          <Box>
            <Typography
              fontWeight={900}
              fontSize={{ xs: 25, md: 32 }}
              color="#102A43"
            >
              {latestPrice !== null
                ? `${formatPrice(latestPrice)} ${currency}`
                : "--"}
            </Typography>

            {percentageChange !== null && (
              <Chip
                size="small"
                label={`${percentageChange >= 0 ? "+" : ""}${percentageChange.toFixed(2)}%`}
                sx={{
                  mt: 0.5,
                  color: percentageChange >= 0 ? "#16845B" : "#C03939",
                  background:
                    percentageChange >= 0 ? "#E5F7EF" : "#FDECEC",
                  fontWeight: 800,
                }}
              />
            )}
          </Box>

          <Stack alignItems="flex-end" spacing={0.5}>
            <Chip
              size="small"
              label="Twelve Data"
              variant="outlined"
              sx={{
                fontWeight: 700,
                color: "#087E8B",
                borderColor: "#B7DDE0",
              }}
            />

            <Typography fontSize={10} color="#8299AD">
              {lastUpdated
                ? `Updated ${lastUpdated}`
                : "Waiting for market data"}
            </Typography>
          </Stack>
        </Stack>

        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Keep this container mounted so the chart can initialize. */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: 350,
            minWidth: 0,
          }}
        >
          <Box
            ref={chartContainerRef}
            sx={{
              width: "100%",
              height: "100%",
            }}
          />

          {loading && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.82)",
                zIndex: 2,
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {!loading && error && candleData.length === 0 && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#FFFFFF",
              }}
            >
              <Typography color="#627D98" textAlign="center">
                Market chart is temporarily unavailable.
              </Typography>
            </Box>
          )}
        </Box>

        <Typography fontSize={11} color="#8299AD" mt={2}>
          Candlesticks display opening, highest, lowest and closing prices.
          Chart data refreshes every 60 seconds. Availability and update
          frequency depend on your Twelve Data API plan.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default TradingChart;
