
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material';

import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import CandlestickChartIcon from '@mui/icons-material/CandlestickChart';

import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';

interface Holding {
  id: string | number;
  symbol: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
}

interface PortfolioState {
  holdings: Holding[];
  cashAvailable: number;
}

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#DCE9E0';
const WHITE = '#FFFFFF';

const cardSx = {
  borderRadius: 3,
  color: TEXT,
  backgroundColor: WHITE,
  border: `1px solid ${BORDER}`,
  boxShadow: '0 4px 18px rgba(23,37,29,0.05)',
};

const Portfolio: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [portfolio, setPortfolio] = useState<PortfolioState>({
    holdings: [],
    cashAvailable: 0,
  });

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        setError('');

        const [holdingsResponse, accountResponse] =
          await Promise.all([
            apiClient.get('/portfolio/holdings'),
            apiClient.get('/portfolio/account'),
          ]);

        const rawHoldings = Array.isArray(
          holdingsResponse.data?.holdings
        )
          ? holdingsResponse.data.holdings
          : [];

        const holdings: Holding[] = rawHoldings
          .map((item: any, index: number) => {
            const quantity = Number(item.quantity || 0);
            const averageCost = Number(item.average_cost || 0);
            const currentPrice = Number(item.current_price || 0);
            const marketValue = Number(item.market_value || 0);
            const gainLoss = Number(item.gain_loss || 0);
            const gainLossPercent = Number(
              item.gain_loss_percent || 0
            );

            return {
              id: item.id || index,
              symbol: String(item.symbol || ''),
              quantity,
              averageCost,
              currentPrice,
              marketValue,
              gainLoss,
              gainLossPercent,
            };
          })
          .filter(
            (item: Holding) => item.symbol.trim() !== ''
          );

        const account = accountResponse.data?.account || null;
        const cashAvailable = Number(
          account?.availableBalance || 0
        );

        setPortfolio({
          holdings,
          cashAvailable,
        });
      } catch (err: any) {
        console.error('Portfolio loading error:', err);

        if (err?.response?.status === 401) {
          setError(
            'Your login session has expired. Please login again.'
          );
        } else {
          setError(
            err?.response?.data?.message ||
              'Your portfolio data is currently unavailable.'
          );
        }

        setPortfolio({
          holdings: [],
          cashAvailable: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    loadPortfolio();
  }, []);

  const totalValue = portfolio.holdings.reduce(
    (total, holding) => total + holding.marketValue,
    0
  );

  const totalGain = portfolio.holdings.reduce(
    (total, holding) => total + holding.gainLoss,
    0
  );

  const investedAmount = portfolio.holdings.reduce(
    (total, holding) =>
      total + holding.quantity * holding.averageCost,
    0
  );

  const gainPercentage =
    investedAmount > 0
      ? (totalGain / investedAmount) * 100
      : 0;

  const money = (value: number) => {
    if (!Number.isFinite(value)) return '$0.00';

    return `$${value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F6FAF7',
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress sx={{ color: GREEN }} />

          <Typography sx={{ color: MUTED }}>
            Loading portfolio...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        color: TEXT,
        backgroundColor: '#F6FAF7',
        pb: 6,
      }}
    >
      <Container maxWidth="xl" sx={{ pt: 4 }}>
        {/* HEADER */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 4 }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: { xs: 30, md: 42 },
                fontWeight: 900,
                color: DARK_GREEN,
              }}
            >
              My Portfolio
            </Typography>

            <Typography sx={{ color: MUTED, mt: 0.5 }}>
              Your investment holdings and account assets.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              onClick={() => navigate('/wallet')}
              sx={{
                color: GREEN,
                borderColor: GREEN,
                textTransform: 'none',
                fontWeight: 700,
                '&:hover': {
                  backgroundColor: PALE_GREEN,
                  borderColor: DARK_GREEN,
                },
              }}
            >
              Wallet
            </Button>

            <Button
              variant="contained"
              startIcon={<CandlestickChartIcon />}
              onClick={() => navigate('/trading')}
              sx={{
                textTransform: 'none',
                fontWeight: 800,
                backgroundColor: GREEN,
                '&:hover': {
                  backgroundColor: DARK_GREEN,
                },
              }}
            >
              Trading
            </Button>
          </Stack>
        </Stack>

        {/* ERROR */}
        {error && (
          <Alert
            severity="info"
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {/* STATS */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 2,
            mb: 3,
          }}
        >
          <StatCard
            title="Portfolio Value"
            value={money(totalValue)}
            subtitle="Current holdings value"
            icon={<AccountBalanceWalletIcon />}
          />

          <StatCard
            title="Gain / Loss"
            value={`${totalGain >= 0 ? '+' : ''}${money(totalGain)}`}
            subtitle={`${gainPercentage >= 0 ? '+' : ''}${gainPercentage.toFixed(2)}%`}
            icon={
              totalGain >= 0 ? (
                <TrendingUpIcon />
              ) : (
                <TrendingDownIcon />
              )
            }
            positive={totalGain >= 0}
          />

          <StatCard
            title="Holdings"
            value={String(portfolio.holdings.length)}
            subtitle="Portfolio assets"
            icon={<ShowChartIcon />}
          />

          <StatCard
            title="Cash Available"
            value={money(portfolio.cashAvailable)}
            subtitle="Available account balance"
            icon={<AccountBalanceWalletIcon />}
          />
        </Box>

        {/* HOLDINGS */}
        {portfolio.holdings.length === 0 ? (
          <Card sx={cardSx}>
            <CardContent
              sx={{
                py: 8,
                px: 3,
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  width: 76,
                  height: 76,
                  borderRadius: '50%',
                  backgroundColor: PALE_GREEN,
                  color: GREEN,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <ShowChartIcon sx={{ fontSize: 42 }} />
              </Box>

              <Typography
                sx={{
                  fontSize: 26,
                  fontWeight: 900,
                  mb: 1,
                  color: TEXT,
                }}
              >
                No Portfolio Holdings
              </Typography>

              <Typography
                sx={{
                  maxWidth: 600,
                  mx: 'auto',
                  color: MUTED,
                  lineHeight: 1.7,
                  mb: 3,
                }}
              >
                There are currently no investment holdings in your
                account. When holdings are added to your account,
                they will appear here automatically.
              </Typography>

              <Button
                variant="contained"
                startIcon={<CandlestickChartIcon />}
                onClick={() => navigate('/trading')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 800,
                  backgroundColor: GREEN,
                  '&:hover': {
                    backgroundColor: DARK_GREEN,
                  },
                }}
              >
                Explore Markets
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card sx={cardSx}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Typography
                sx={{
                  fontSize: 22,
                  fontWeight: 900,
                  mb: 3,
                  color: TEXT,
                }}
              >
                Portfolio Holdings
              </Typography>

              <Box sx={{ overflowX: 'auto' }}>
                <Box sx={{ minWidth: 850 }}>
                  {/* TABLE HEADER */}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns:
                        '1.2fr 1fr 1fr 1fr 1.2fr 1.2fr',
                      gap: 2,
                      p: 2,
                      color: DARK_GREEN,
                      backgroundColor: PALE_GREEN,
                      borderRadius: 2,
                      fontSize: 12,
                      fontWeight: 900,
                      textTransform: 'uppercase',
                    }}
                  >
                    <Box>Asset</Box>
                    <Box>Quantity</Box>
                    <Box>Average Cost</Box>
                    <Box>Current Price</Box>
                    <Box>Value</Box>
                    <Box>Gain / Loss</Box>
                  </Box>

                  {/* HOLDINGS */}
                  {portfolio.holdings.map((holding) => (
                    <Box
                      key={holding.id}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns:
                          '1.2fr 1fr 1fr 1fr 1.2fr 1.2fr',
                        gap: 2,
                        p: 2,
                        alignItems: 'center',
                        borderBottom: `1px solid ${BORDER}`,
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 900,
                          color: DARK_GREEN,
                        }}
                      >
                        {holding.symbol}
                      </Typography>

                      <Typography sx={{ color: TEXT }}>
                        {holding.quantity}
                      </Typography>

                      <Typography sx={{ color: TEXT }}>
                        {money(holding.averageCost)}
                      </Typography>

                      <Typography sx={{ color: TEXT }}>
                        {money(holding.currentPrice)}
                      </Typography>

                      <Typography
                        sx={{
                          color: TEXT,
                          fontWeight: 700,
                        }}
                      >
                        {money(holding.marketValue)}
                      </Typography>

                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            color:
                              holding.gainLoss >= 0
                                ? GREEN
                                : '#D32F2F',
                          }}
                        >
                          {holding.gainLoss >= 0 ? '+' : ''}
                          {money(holding.gainLoss)}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            color:
                              holding.gainLoss >= 0
                                ? GREEN
                                : '#D32F2F',
                          }}
                        >
                          {holding.gainLossPercent >= 0 ? '+' : ''}
                          {holding.gainLossPercent.toFixed(2)}%
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  );
};

/* ============================================================
   STAT CARD
============================================================ */

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  positive?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  positive,
}) => {
  return (
    <Card
      sx={{
        ...cardSx,
        height: '100%',
      }}
    >
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            sx={{
              color: MUTED,
              fontSize: 12,
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              backgroundColor: PALE_GREEN,
              color:
                positive === false ? '#D32F2F' : GREEN,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Stack>

        <Typography
          sx={{
            mt: 2,
            fontSize: 25,
            fontWeight: 900,
            color: TEXT,
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </Typography>

        <Typography
          sx={{
            mt: 0.5,
            color: MUTED,
            fontSize: 12,
          }}
        >
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default Portfolio;
