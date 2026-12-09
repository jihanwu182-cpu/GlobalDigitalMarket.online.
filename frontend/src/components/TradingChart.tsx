
import React, { useEffect, useMemo, useState } from "react";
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
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000/api"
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
  { value: "1m", label: "1 minute" },
  { value: "5m", label: "5 minutes" },
  { value: "15m", label: "15 minutes" },
  { value: "1h", label: "1 hour" },
  { value: "4h", label: "4 hours" },
  { value: "1day", label: "1 day" },
];

const TradingChart: React.FC = () => {
  const [symbol, setSymbol] = useState("BTC/USD");
  const [interval, setInterval] = useState("1h");
  const [data, setData] = useState<ChartPoint[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadChart = async () => {
      setLoading(true);
      setError("");

      try {
        const url =
         `${API_BASE_URL}/market/chart/${encodeURIComponent(symbol)}?interval=${interval}&outputsize=100`
          `?interval=${encodeURIComponent(interval)}&outputsize=100`;

        const response = await fetch(url, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load market chart."
          );
        }

        if (!Array.isArray(result.chartData) || !result.chartData.length) {
          throw new Error("No historical market data is available.");
        }

        setData(result.chartData);
        setCurrency(result.currency || "USD");
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError(err.message || "Market chart could not be loaded.");
          setData([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadChart();

    return () => controller.abort();
  }, [symbol, interval]);

  const latestPrice = data.length
    ? data[data.length - 1].close
    : null;

  const firstPrice = data.length
    ? data[0].close
    : null;

  const percentageChange =
    latestPrice !== null &&
    firstPrice !== null &&
    firstPrice !== 0
      ? ((latestPrice - firstPrice) / firstPrice) * 100
      : null;

  const chartData = useMemo(
    () =>
      data.map((point) => ({
        ...point,
        displayTime: point.datetime,
      })),
    [data]
  );

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 6,
    }).format(value);

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        border: "1px solid #E2E8F0",
        borderRadius: 3,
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
            <Typography fontWeight={800} color="#102A43">
              Live Market Chart
            </Typography>
            <Typography fontSize={12} color="#627D98">
              Historical prices supplied by Twelve Data
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <FormControl size="small" sx={{ minWidth: 125 }}>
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

            <FormControl size="small" sx={{ minWidth: 115 }}>
              <Select
                value={interval}
                onChange={(event) => setInterval(event.target.value)}
                aria-label="Select chart interval"
              >
                {intervals.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {latestPrice !== null && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            mb={2}
            flexWrap="wrap"
          >
            <Typography
              fontWeight={900}
              fontSize={{ xs: 24, md: 30 }}
              color="#102A43"
            >
              {formatPrice(latestPrice)} {currency}
            </Typography>

            {percentageChange !== null && (
              <Chip
                size="small"
                label={`${percentageChange >= 0 ? "+" : ""}${percentageChange.toFixed(2)}% over displayed period`}
                sx={{
                  color: percentageChange >= 0 ? "#16845B" : "#C03939",
                  background:
                    percentageChange >= 0 ? "#E5F7EF" : "#FDECEC",
                  fontWeight: 700,
                }}
              />
            )}
          </Stack>
        )}

        {loading && (
          <Box
            sx={{
              minHeight: 300,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {!loading && error && (
          <Alert severity="warning">{error}</Alert>
        )}

        {!loading && !error && chartData.length > 0 && (
          <Box sx={{ width: "100%", height: { xs: 280, md: 350 } }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#E8EEF3"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="displayTime"
                  tick={{ fontSize: 10, fill: "#627D98" }}
                  minTickGap={35}
                  tickFormatter={(value) => {
                    const date = new Date(value.replace(" ", "T"));
                    return Number.isNaN(date.getTime())
                      ? value
                      : date.toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        });
                  }}
                />

                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 10, fill: "#627D98" }}
                  tickFormatter={(value) => formatPrice(Number(value))}
                  width={75}
                />

                <Tooltip
                  labelFormatter={(value) => String(value)}
                  formatter={(value) => [
                    `${formatPrice(Number(value))} ${currency}`,
                    "Closing price",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="close"
                  stroke="#087E8B"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )}

        <Typography
          fontSize={11}
          color="#8299AD"
          mt={2}
        >
          Chart displays historical closing prices for the selected
          instrument and interval. Data availability and update frequency
          depend on the market data provider and your API plan.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default TradingChart;
