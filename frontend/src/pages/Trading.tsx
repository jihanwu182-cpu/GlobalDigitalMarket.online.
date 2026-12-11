
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';

interface TradingPair {
  symbol: string;
  name: string;
  category: 'Forex' | 'Crypto' | 'Stocks' | 'Commodities';
}

interface ChartPoint {
  datetime: string;
  price: number;
}

interface QuoteData {
  symbol: string;
  providerSymbol?: string;
  price: number;
  change: number;
  changePercent: number;
  currency?: string;
  exchange?: string | null;
  timestamp?: string | number | null;
}

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#DCE9E0';
const WHITE = '#FFFFFF';

const TRADING_PAIRS: TradingPair[] = [
  // FOREX
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', category: 'Forex' },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', category: 'Forex' },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', category: 'Forex' },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', category: 'Forex' },
  { symbol: 'AUD/USD', name: 'Australian Dollar / US Dollar', category: 'Forex' },
  { symbol: 'USD/CAD', name: 'US Dollar / Canadian Dollar', category: 'Forex' },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar / US Dollar', category: 'Forex' },
  { symbol: 'EUR/GBP', name: 'Euro / British Pound', category: 'Forex' },
  { symbol: 'EUR/JPY', name: 'Euro / Japanese Yen', category: 'Forex' },
  { symbol: 'GBP/JPY', name: 'British Pound / Japanese Yen', category: 'Forex' },
  { symbol: 'AUD/JPY', name: 'Australian Dollar / Japanese Yen', category: 'Forex' },
  { symbol: 'USD/NGN', name: 'US Dollar / Nigerian Naira', category: 'Forex' },

  // CRYPTO
  { symbol: 'BTC/USD', name: 'Bitcoin / US Dollar', category: 'Crypto' },
  { symbol: 'ETH/USD', name: 'Ethereum / US Dollar', category: 'Crypto' },
  { symbol: 'BNB/USD', name: 'BNB / US Dollar', category: 'Crypto' },
  { symbol: 'XRP/USD', name: 'XRP / US Dollar', category: 'Crypto' },
  { symbol: 'SOL/USD', name: 'Solana / US Dollar', category: 'Crypto' },
  { symbol: 'ADA/USD', name: 'Cardano / US Dollar', category: 'Crypto' },
  { symbol: 'DOGE/USD', name: 'Dogecoin / US Dollar', category: 'Crypto' },

  // STOCKS
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'Stocks' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'Stocks' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', category: 'Stocks' },
  { symbol: 'TSLA', name: 'Tesla Inc.', category: 'Stocks' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', category: 'Stocks' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', category: 'Stocks' },

  // COMMODITIES
  { symbol: 'GOLD/USD', name: 'Gold / US Dollar', category: 'Commodities' },
  { symbol: 'SILVER/USD', name: 'Silver / US Dollar', category: 'Commodities' },
  { symbol: 'OIL/USD', name: 'Crude Oil / US Dollar', category: 'Commodities' },
];

const TIMEFRAMES = [
  { label: '1m', value: '1m' },
  { label: '5m', value: '5m' },
  { label: '15m', value: '15m' },
  { label: '1H', value: '1h' },
  { label: '4H', value: '4h' },
  { label: '1D', value: '1day' },
];

const cardSx = {
  borderRadius: 3,
  backgroundColor: WHITE,
  color: TEXT,
  border: `1px solid ${BORDER}`,
  boxShadow: '0 4px 18px rgba(23, 37, 29, 0.05)',
};

const fieldSx = {
  '& .MuiInputLabel-root': {
    color: MUTED,
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: GREEN,
  },
  '& .MuiOutlinedInput-root': {
    color: TEXT,
    backgroundColor: WHITE,
    '& fieldset': {
      borderColor: BORDER,
    },
    '&:hover fieldset': {
      borderColor: GREEN,
    },
    '&.Mui-focused fieldset': {
      borderColor: GREEN,
      borderWidth: 2,
    },
  },
  '& .MuiSelect-icon': {
    color: GREEN,
  },
};

const Trading: React.FC = () => {
  const navigate = useNavigate();

  const [symbol, setSymbol] = useState('EUR/USD');
  const [amount, setAmount] = useState('');
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [timeframe, setTimeframe] = useState('1h');

  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  const [loadingQuote, setLoadingQuote] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const selectedPair = useMemo(() => {
    return (
      TRADING_PAIRS.find((pair) => pair.symbol === symbol) ||
      TRADING_PAIRS[0]
    );
  }, [symbol]);

  const formatPrice = (price: number): string => {
    if (!Number.isFinite(price)) return '—';

    if (price >= 1000) {
      return price.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }

    if (price >= 10) return price.toFixed(2);

    return price.toFixed(4);
  };

  const formatDateTime = (value: string): string => {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadQuote = async () => {
    try {
      setLoadingQuote(true);

      const response = await apiClient.get(
        `/market/quotes/${encodeURIComponent(symbol)}`
      );

      const data = response.data;

      if (!data || !Number.isFinite(Number(data.price))) {
        throw new Error(
          'The market provider did not return a valid price.'
        );
      }

      setQuote({
        symbol: data.symbol || symbol,
        providerSymbol: data.providerSymbol,
        price: Number(data.price),
        change: Number(data.change) || 0,
        changePercent: Number(data.changePercent) || 0,
        currency: data.currency || 'USD',
        exchange: data.exchange || null,
        timestamp: data.timestamp || null,
      });

      setErrorMessage('');
    } catch (error: any) {
      console.error('QUOTE ERROR:', error);

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Unable to load live market price.';

      setErrorMessage(message);
    } finally {
      setLoadingQuote(false);
    }
  };

  const loadChart = async () => {
    try {
      setLoadingChart(true);

      const response = await apiClient.get(
        `/market/chart/${encodeURIComponent(symbol)}`,
        {
          params: {
            interval: timeframe,
            outputsize: 100,
          },
        }
      );

      const serverData = response.data?.chartData;

      if (!Array.isArray(serverData)) {
        throw new Error(
          'The market provider did not return chart data.'
        );
      }

      const formattedData: ChartPoint[] = serverData
        .map((item: any) => ({
          datetime: String(item.datetime || ''),
          price: Number(item.close),
        }))
        .filter(
          (item: ChartPoint) =>
            item.datetime && Number.isFinite(item.price)
        );

      setChartData(formattedData);
      setErrorMessage('');
    } catch (error: any) {
      console.error('CHART ERROR:', error);

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Unable to load live chart data.';

      setErrorMessage(message);
      setChartData([]);
    } finally {
      setLoadingChart(false);
    }
  };

  useEffect(() => {
    loadQuote();
    loadChart();
  }, [symbol, timeframe]);

  const handleRefresh = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    await Promise.all([loadQuote(), loadChart()]);
  };

  const handleTrade = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage('');
    setSuccessMessage('');

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Please enter a valid trade amount.');
      return;
    }

    // This prepares an order only. It does not execute a real trade.
    setSuccessMessage(
      `${side} order prepared for ${symbol} for $${numericAmount.toLocaleString(
        'en-US',
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }
      )}.`
    );
  };

  const currentPrice =
    quote?.price ??
    (chartData.length > 0
      ? chartData[chartData.length - 1].price
      : 0);

  const change = quote?.change ?? 0;
  const changePercent = quote?.changePercent ?? 0;
  const isPositive = changePercent >= 0;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#F6FAF7',
        color: TEXT,
        pb: 6,
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          backgroundColor: WHITE,
          borderBottom: `1px solid ${BORDER}`,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <Box
          sx={{
            maxWidth: 1400,
            mx: 'auto',
            px: { xs: 2, md: 4 },
            py: 2,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: { xs: 19, sm: 24 },
                  fontWeight: 800,
                  color: DARK_GREEN,
                }}
              >
                Global Digital Market
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1,
                }}
              >
                LIVE TRADING WORKSPACE
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
            >
              <Button
                onClick={handleRefresh}
                startIcon={<RefreshIcon />}
                disabled={loadingQuote || loadingChart}
                sx={{
                  color: GREEN,
                  fontWeight: 700,
                  textTransform: 'none',
                }}
              >
                Refresh
              </Button>

              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/')}
                sx={{
                  color: DARK_GREEN,
                  fontWeight: 700,
                  textTransform: 'none',
                }}
              >
                Dashboard
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Box>

      {/* MAIN */}
      <Box
        sx={{
          maxWidth: 1400,
          mx: 'auto',
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 5 },
        }}
      >
        {/* TITLE */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: { xs: 29, md: 40 },
              fontWeight: 800,
              color: TEXT,
            }}
          >
            Trading
          </Typography>

          <Typography sx={{ color: MUTED, mt: 1 }}>
            Live market prices and charts for forex, crypto, stocks and commodities.
          </Typography>
        </Box>

        {/* MESSAGES */}
        {errorMessage && (
          <Alert
            severity="error"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setErrorMessage('')}
          >
            {errorMessage}
          </Alert>
        )}

        {successMessage && (
          <Alert
            severity="success"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setSuccessMessage('')}
          >
            {successMessage}
          </Alert>
        )}

        {/* MARKET HEADER */}
        <Card
          sx={{
            mb: 3,
            borderRadius: 3,
            color: WHITE,
            background: `linear-gradient(120deg, ${DARK_GREEN}, ${GREEN})`,
            border: 'none',
            boxShadow: '0 8px 24px rgba(7,134,75,0.15)',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={3}
            >
              <Box>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <ShowChartIcon sx={{ color: '#D7F8E4', fontSize: 32 }} />

                  <Typography
                    sx={{
                      fontSize: { xs: 26, md: 34 },
                      fontWeight: 800,
                    }}
                  >
                    {selectedPair.symbol}
                  </Typography>
                </Stack>

                <Typography sx={{ color: '#D7F8E4', mt: 0.5 }}>
                  {selectedPair.name}
                </Typography>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
              >
                <Box>
                  <Typography
                    sx={{
                      color: '#D7F8E4',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    LIVE PRICE
                  </Typography>

                  <Typography sx={{ fontSize: 26, fontWeight: 800 }}>
                    {loadingQuote ? (
                      <CircularProgress size={25} sx={{ color: WHITE }} />
                    ) : (
                      formatPrice(currentPrice)
                    )}
                  </Typography>
                </Box>

                <Chip
                  label={`${isPositive ? '+' : ''}${changePercent.toFixed(2)}%`}
                  sx={{
                    color: WHITE,
                    backgroundColor: isPositive
                      ? 'rgba(255,255,255,0.20)'
                      : '#B52C49',
                    fontWeight: 800,
                  }}
                />

                <Chip
                  label={selectedPair.category}
                  sx={{
                    color: DARK_GREEN,
                    backgroundColor: WHITE,
                    fontWeight: 700,
                  }}
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* CONTENT */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1fr) 380px',
            },
            gap: 3,
          }}
        >
          {/* CHART */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography sx={{ fontSize: 21, fontWeight: 800 }}>
                    {selectedPair.symbol} Chart
                  </Typography>

                  <Typography sx={{ color: MUTED, fontSize: 12 }}>
                    Live market price history
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    overflowX: 'auto',
                    maxWidth: '100%',
                    pb: 0.5,
                  }}
                >
                  {TIMEFRAMES.map((item) => (
                    <Button
                      key={item.value}
                      size="small"
                      onClick={() => setTimeframe(item.value)}
                      variant={timeframe === item.value ? 'contained' : 'outlined'}
                      sx={{
                        minWidth: 48,
                        color: timeframe === item.value ? WHITE : GREEN,
                        backgroundColor:
                          timeframe === item.value ? GREEN : WHITE,
                        borderColor: GREEN,
                        fontWeight: 700,
                        textTransform: 'none',
                        '&:hover': {
                          backgroundColor:
                            timeframe === item.value ? DARK_GREEN : PALE_GREEN,
                          borderColor: DARK_GREEN,
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  ))}
                </Stack>
              </Stack>

              <Divider sx={{ borderColor: BORDER, mb: 3 }} />

              {/* LIVE CHART */}
              <Box
                sx={{
                  width: '100%',
                  height: { xs: 320, md: 430 },
                  position: 'relative',
                }}
              >
                {loadingChart ? (
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                    spacing={2}
                  >
                    <CircularProgress sx={{ color: GREEN }} />

                    <Typography sx={{ color: MUTED }}>
                      Loading live market data...
                    </Typography>
                  </Stack>
                ) : chartData.length === 0 ? (
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                    spacing={1}
                  >
                    <ShowChartIcon sx={{ fontSize: 55, color: GREEN }} />

                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 18,
                        color: TEXT,
                      }}
                    >
                      No chart data available
                    </Typography>

                    <Typography sx={{ color: MUTED, fontSize: 13 }}>
                      Try another pair or timeframe.
                    </Typography>
                  </Stack>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 20,
                        left: 5,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid
                        stroke={BORDER}
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="datetime"
                        tick={{
                          fill: MUTED,
                          fontSize: 10,
                        }}
                        axisLine={{ stroke: BORDER }}
                        tickLine={false}
                        tickFormatter={(value) =>
                          String(value).slice(11, 16)
                        }
                      />

                      <YAxis
                        domain={['auto', 'auto']}
                        tick={{
                          fill: MUTED,
                          fontSize: 10,
                        }}
                        axisLine={{ stroke: BORDER }}
                        tickLine={false}
                        tickFormatter={(value) =>
                          formatPrice(Number(value))
                        }
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: WHITE,
                          border: `1px solid ${BORDER}`,
                          borderRadius: 8,
                          color: TEXT,
                          boxShadow: '0 4px 14px rgba(23,37,29,0.10)',
                        }}
                        formatter={(value) => [
                          formatPrice(Number(value)),
                          'Price',
                        ]}
                        labelFormatter={(label) =>
                          formatDateTime(String(label))
                        }
                      />

                      <Line
                        type="monotone"
                        dataKey="price"
                        stroke={GREEN}
                        strokeWidth={3}
                        dot={false}
                        activeDot={{
                          r: 5,
                          fill: GREEN,
                          stroke: WHITE,
                          strokeWidth: 2,
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Box>

              {/* CHART INFORMATION */}
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: PALE_GREEN,
                  border: `1px solid ${BORDER}`,
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={3}
                >
                  <Box>
                    <Typography sx={{ color: MUTED, fontSize: 11, fontWeight: 700 }}>
                      PRICE
                    </Typography>

                    <Typography sx={{ fontWeight: 800, color: TEXT }}>
                      {formatPrice(currentPrice)}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ color: MUTED, fontSize: 11, fontWeight: 700 }}>
                      CHANGE
                    </Typography>

                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: change >= 0 ? GREEN : '#D32F2F',
                      }}
                    >
                      {change >= 0 ? '+' : ''}
                      {change.toFixed(4)}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ color: MUTED, fontSize: 11, fontWeight: 700 }}>
                      TIMEFRAME
                    </Typography>

                    <Typography sx={{ fontWeight: 800, color: TEXT }}>
                      {TIMEFRAMES.find((item) => item.value === timeframe)?.label ||
                        timeframe}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ color: MUTED, fontSize: 11, fontWeight: 700 }}>
                      DATA
                    </Typography>

                    <Typography sx={{ fontWeight: 800, color: GREEN }}>
                      LIVE
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* ORDER PANEL */}
          <Card sx={{ ...cardSx, height: 'fit-content' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography
                sx={{
                  fontSize: 23,
                  fontWeight: 800,
                  mb: 3,
                  color: TEXT,
                }}
              >
                Place Order
              </Typography>

              <Box component="form" onSubmit={handleTrade}>
                {/* PAIR */}
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Trading Pair</InputLabel>

                  <Select
                    value={symbol}
                    label="Trading Pair"
                    onChange={(event) => setSymbol(event.target.value)}
                    sx={fieldSx}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          maxHeight: 450,
                        },
                      },
                    }}
                  >
                    {['Forex', 'Crypto', 'Stocks', 'Commodities'].map(
                      (category) => (
                        <React.Fragment key={category}>
                          <MenuItem
                            disabled
                            sx={{
                              fontWeight: 800,
                              color: `${GREEN} !important`,
                              backgroundColor: PALE_GREEN,
                            }}
                          >
                            {category}
                          </MenuItem>

                          {TRADING_PAIRS.filter(
                            (pair) => pair.category === category
                          ).map((pair) => (
                            <MenuItem key={pair.symbol} value={pair.symbol}>
                              {pair.symbol} — {pair.name}
                            </MenuItem>
                          ))}
                        </React.Fragment>
                      )
                    )}
                  </Select>
                </FormControl>

                {/* BUY / SELL */}
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Button
                    fullWidth
                    type="button"
                    onClick={() => setSide('BUY')}
                    variant={side === 'BUY' ? 'contained' : 'outlined'}
                    sx={{
                      py: 1.4,
                      fontWeight: 800,
                      textTransform: 'none',
                      color: side === 'BUY' ? WHITE : GREEN,
                      borderColor: GREEN,
                      backgroundColor: side === 'BUY' ? GREEN : WHITE,
                      '&:hover': {
                        backgroundColor: side === 'BUY' ? DARK_GREEN : PALE_GREEN,
                      },
                    }}
                  >
                    Buy
                  </Button>

                  <Button
                    fullWidth
                    type="button"
                    onClick={() => setSide('SELL')}
                    variant={side === 'SELL' ? 'contained' : 'outlined'}
                    sx={{
                      py: 1.4,
                      fontWeight: 800,
                      textTransform: 'none',
                      color: side === 'SELL' ? WHITE : '#D32F2F',
                      borderColor: '#D32F2F',
                      backgroundColor: side === 'SELL' ? '#D32F2F' : WHITE,
                      '&:hover': {
                        backgroundColor: side === 'SELL' ? '#B71C1C' : '#FDECEC',
                      },
                    }}
                  >
                    Sell
                  </Button>
                </Stack>

                {/* AMOUNT */}
                <TextField
                  fullWidth
                  label="Trade Amount (USD)"
                  type="number"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  sx={{
                    ...fieldSx,
                    mb: 2,
                  }}
                />

                {/* SELECTED INSTRUMENT */}
                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    backgroundColor: PALE_GREEN,
                    border: `1px solid ${BORDER}`,
                  }}
                >
                  <Typography
                    sx={{
                      color: MUTED,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    SELECTED INSTRUMENT
                  </Typography>

                  <Typography sx={{ fontWeight: 800, mt: 0.5, color: TEXT }}>
                    {selectedPair.symbol}
                  </Typography>

                  <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.5 }}>
                    {selectedPair.name}
                  </Typography>

                  <Typography
                    sx={{
                      color: GREEN,
                      fontSize: 13,
                      mt: 1,
                      fontWeight: 700,
                    }}
                  >
                    Live Price:{' '}
                    {loadingQuote ? 'Loading...' : formatPrice(currentPrice)}
                  </Typography>
                </Box>

                {/* ORDER BUTTON */}
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  startIcon={<TrendingUpIcon />}
                  sx={{
                    py: 1.5,
                    fontWeight: 800,
                    textTransform: 'none',
                    backgroundColor: GREEN,
                    color: WHITE,
                    '&:hover': {
                      backgroundColor: DARK_GREEN,
                    },
                  }}
                >
                  {side === 'BUY'
                    ? 'Prepare Buy Order'
                    : 'Prepare Sell Order'}
                </Button>
              </Box>

              <Divider sx={{ my: 3, borderColor: BORDER }} />

              {/* WALLET */}
              <Button
                fullWidth
                variant="outlined"
                startIcon={<AccountBalanceWalletIcon />}
                onClick={() => navigate('/wallet')}
                sx={{
                  color: GREEN,
                  borderColor: GREEN,
                  fontWeight: 700,
                  textTransform: 'none',
                  py: 1.2,
                  '&:hover': {
                    backgroundColor: PALE_GREEN,
                    borderColor: DARK_GREEN,
                  },
                }}
              >
                Open Wallet
              </Button>
            </CardContent>
          </Card>
        </Box>

        {/* AVAILABLE MARKETS */}
        <Card sx={{ ...cardSx, mt: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography
              sx={{
                fontSize: 22,
                fontWeight: 800,
                mb: 1,
                color: TEXT,
              }}
            >
              Available Markets
            </Typography>

            <Typography
              sx={{
                color: MUTED,
                fontSize: 12,
                mb: 2,
              }}
            >
              Select a market to load its live price and chart.
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
            >
              {TRADING_PAIRS.map((pair) => (
                <Chip
                  key={pair.symbol}
                  label={pair.symbol}
                  onClick={() => setSymbol(pair.symbol)}
                  variant={symbol === pair.symbol ? 'filled' : 'outlined'}
                  sx={{
                    color: symbol === pair.symbol ? WHITE : GREEN,
                    borderColor: GREEN,
                    backgroundColor:
                      symbol === pair.symbol ? GREEN : WHITE,
                    fontWeight: 700,
                    mb: 1,
                    '&:hover': {
                      backgroundColor:
                        symbol === pair.symbol ? DARK_GREEN : PALE_GREEN,
                    },
                  }}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Trading;
