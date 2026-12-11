
import React, { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import CancelIcon from '@mui/icons-material/Cancel';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import { useNavigate } from 'react-router-dom';

import apiClient from '../services/apiClient';

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#DCE9E0';
const PAGE_BG = '#F6FAF7';

interface Transaction {
  id: number;
  transactionReference?: string;
  transactionNumber?: string;
  transactionType?: string;
  type?: string;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  method?: string;
  status?: string;
  description?: string;
  proofOfPaymentUrl?: string | null;
  adminNote?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

const numberValue = (value: unknown): number => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const money = (value: number, currency = 'USD'): string => {
  const safeValue = numberValue(value);

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeValue);
  } catch {
    return `${currency} ${safeValue.toFixed(2)}`;
  }
};

const formatDate = (value?: string): string => {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getTransactionType = (transaction: Transaction): string =>
  String(
    transaction.transactionType ||
    transaction.type ||
    'TRANSACTION'
  ).toUpperCase();

const getStatus = (transaction: Transaction): string =>
  String(transaction.status || 'PENDING').toUpperCase();

interface StatusChipProps {
  status: string;
}

const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const normalized = status.toUpperCase();

  if (
    ['COMPLETED', 'APPROVED', 'SUCCESS', 'SUCCESSFUL'].includes(normalized)
  ) {
    return (
      <Chip
        icon={<CheckCircleIcon />}
        label={status}
        size="small"
        sx={{
          color: DARK_GREEN,
          backgroundColor: PALE_GREEN,
          fontWeight: 800,
          '& .MuiChip-icon': { color: GREEN },
        }}
      />
    );
  }

  if (['REJECTED', 'FAILED', 'CANCELLED'].includes(normalized)) {
    return (
      <Chip
        icon={<CancelIcon />}
        label={status}
        size="small"
        sx={{
          color: '#B42336',
          backgroundColor: '#FDECEF',
          fontWeight: 800,
          '& .MuiChip-icon': { color: '#D92D45' },
        }}
      />
    );
  }

  if (['PROCESSING', 'PENDING'].includes(normalized)) {
    return (
      <Chip
        icon={<PendingIcon />}
        label={status}
        size="small"
        sx={{
          color: '#946200',
          backgroundColor: '#FFF5D9',
          fontWeight: 800,
          '& .MuiChip-icon': { color: '#C58A00' },
        }}
      />
    );
  }

  return (
    <Chip
      icon={<ErrorOutlineIcon />}
      label={status}
      size="small"
      sx={{
        color: '#52665A',
        backgroundColor: '#EDF2EE',
        fontWeight: 800,
        '& .MuiChip-icon': { color: MUTED },
      }}
    />
  );
};

const TransactionIcon: React.FC<{ type: string }> = ({ type }) => {
  const normalized = type.toUpperCase();

  if (normalized.includes('DEPOSIT')) {
    return <AddCircleOutlineIcon sx={{ color: GREEN }} />;
  }

  if (normalized.includes('WITHDRAW')) {
    return <RemoveCircleOutlineIcon sx={{ color: '#D92D45' }} />;
  }

  return <SwapHorizIcon sx={{ color: GREEN }} />;
};

const AccountStatement: React.FC = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadTransactions = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await apiClient.get('/wallet/transactions');
      const data = response.data || {};

      const received = Array.isArray(data.transactions)
        ? data.transactions
        : [];

      setTransactions(received);
    } catch (requestError: any) {
      console.error('Account statement error:', requestError);

      if (requestError?.response?.status === 401) {
        setError('Your login session has expired. Please login again.');
      } else {
        setError(
          requestError?.response?.data?.message ||
          requestError?.response?.data?.error ||
          'Unable to load your account statement.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const summary = useMemo(() => {
    let deposits = 0;
    let withdrawals = 0;

    transactions.forEach((transaction) => {
      const type = getTransactionType(transaction);
      const status = getStatus(transaction);
      const amount = numberValue(transaction.amount);

      const completed = [
        'COMPLETED',
        'APPROVED',
        'SUCCESS',
        'SUCCESSFUL',
      ].includes(status);

      if (type.includes('DEPOSIT') && completed) {
        deposits += amount;
      }

      if (type.includes('WITHDRAW') && completed) {
        withdrawals += amount;
      }
    });

    return {
      deposits,
      withdrawals,
      count: transactions.length,
    };
  }, [transactions]);

  const goBack = () => navigate('/dashboard');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        color: TEXT,
        backgroundColor: PAGE_BG,
        pb: 6,
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(14px)',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ py: 1.5 }}
          >
            <IconButton
              onClick={goBack}
              sx={{
                color: GREEN,
                backgroundColor: PALE_GREEN,
                '&:hover': { backgroundColor: '#D8F0E1' },
              }}
            >
              <ArrowBackIcon />
            </IconButton>

            <Box sx={{ flexGrow: 1 }}>
              <Typography
                sx={{
                  fontSize: { xs: 18, sm: 22 },
                  fontWeight: 900,
                  color: TEXT,
                }}
              >
                Account Statement
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 10,
                  letterSpacing: 1,
                  fontWeight: 700,
                }}
              >
                TRANSACTION HISTORY
              </Typography>
            </Box>

            <IconButton
              onClick={() => loadTransactions(true)}
              disabled={refreshing}
              sx={{
                color: GREEN,
                backgroundColor: PALE_GREEN,
                '&:hover': { backgroundColor: '#D8F0E1' },
              }}
            >
              {refreshing ? (
                <CircularProgress size={22} sx={{ color: GREEN }} />
              ) : (
                <RefreshIcon />
              )}
            </IconButton>
          </Stack>
        </Container>
      </Box>

      <Container
        maxWidth="xl"
        sx={{ py: { xs: 3, md: 5 } }}
      >
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: PALE_GREEN,
                color: GREEN,
              }}
            >
              <ReceiptLongIcon sx={{ fontSize: 30 }} />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: { xs: 27, md: 38 },
                  fontWeight: 900,
                  color: TEXT,
                }}
              >
                Account Statement
              </Typography>

              <Typography sx={{ color: MUTED, mt: 0.5 }}>
                View your deposits, withdrawals and account transactions.
              </Typography>
            </Box>
          </Stack>
        </Box>

        {error && (
          <Alert
            severity="error"
            onClose={() => setError('')}
            sx={{ mb: 3, borderRadius: 2 }}
          >
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(3,1fr)',
            },
            gap: 2,
            mb: 3,
          }}
        >
          <SummaryCard
            title="Total Transactions"
            value={String(summary.count)}
            icon={<ReceiptLongIcon />}
          />

          <SummaryCard
            title="Completed Deposits"
            value={money(summary.deposits)}
            icon={<AddCircleOutlineIcon />}
          />

          <SummaryCard
            title="Completed Withdrawals"
            value={money(summary.withdrawals)}
            icon={<RemoveCircleOutlineIcon />}
          />
        </Box>

        <Card
          sx={{
            borderRadius: 4,
            color: TEXT,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${BORDER}`,
            boxShadow: '0 5px 22px rgba(23,37,29,0.045)',
          }}
        >
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 900, color: TEXT }}>
                  Transaction History
                </Typography>

                <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.4 }}>
                  Your latest account activity
                </Typography>
              </Box>

              <Button
                startIcon={<RefreshIcon />}
                onClick={() => loadTransactions(true)}
                disabled={refreshing}
                sx={{
                  color: GREEN,
                  textTransform: 'none',
                  fontWeight: 800,
                  '&:hover': { backgroundColor: PALE_GREEN },
                }}
              >
                Refresh
              </Button>
            </Stack>

            <Divider sx={{ mb: 2, borderColor: BORDER }} />

            {loading ? (
              <Box
                sx={{
                  py: 8,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <CircularProgress sx={{ color: GREEN }} />
              </Box>
            ) : transactions.length === 0 ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <ReceiptLongIcon sx={{ fontSize: 60, color: '#A7BCAF' }} />

                <Typography
                  sx={{ mt: 2, fontSize: 19, fontWeight: 900, color: TEXT }}
                >
                  No transactions yet
                </Typography>

                <Typography sx={{ mt: 0.7, color: MUTED, fontSize: 13 }}>
                  Your deposits, withdrawals and other account activity will appear here.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {transactions.map((transaction) => {
                  const type = getTransactionType(transaction);
                  const status = getStatus(transaction);
                  const currency = transaction.currency || 'USD';
                  const amount = numberValue(transaction.amount);

                  const reference =
                    transaction.transactionReference ||
                    transaction.transactionNumber ||
                    `Transaction #${transaction.id}`;

                  const method =
                    transaction.paymentMethod ||
                    transaction.method ||
                    'Not specified';

                  const isWithdrawal = type.includes('WITHDRAW');
                  const isDeposit = type.includes('DEPOSIT');

                  return (
                    <Box
                      key={transaction.id}
                      sx={{
                        p: { xs: 1.8, md: 2 },
                        borderRadius: 3,
                        backgroundColor: '#FFFFFF',
                        border: `1px solid ${BORDER}`,
                        transition: 'background-color 0.2s ease',
                        '&:hover': { backgroundColor: '#FAFDFB' },
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        alignItems={{ xs: 'stretch', sm: 'center' }}
                      >
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            minWidth: 48,
                            borderRadius: 2.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: PALE_GREEN,
                          }}
                        >
                          <TransactionIcon type={type} />
                        </Box>

                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={{ xs: 0.5, sm: 1 }}
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                          >
                            <Typography sx={{ fontSize: 15, fontWeight: 900, color: TEXT }}>
                              {type}
                            </Typography>

                            <StatusChip status={status} />
                          </Stack>

                          <Typography
                            sx={{
                              color: MUTED,
                              fontSize: 11,
                              mt: 0.6,
                              wordBreak: 'break-word',
                            }}
                          >
                            Reference: {reference}
                          </Typography>

                          <Typography sx={{ color: MUTED, fontSize: 11, mt: 0.3 }}>
                            Method: {method}
                          </Typography>

                          {transaction.description && (
                            <Typography sx={{ color: '#52665A', fontSize: 11, mt: 0.7 }}>
                              {transaction.description}
                            </Typography>
                          )}

                          {transaction.adminNote && (
                            <Box
                              sx={{
                                mt: 1,
                                p: 1,
                                borderRadius: 2,
                                backgroundColor: '#FFF8E8',
                                border: '1px solid #F2E3BB',
                              }}
                            >
                              <Typography
                                sx={{
                                  color: '#946200',
                                  fontSize: 10,
                                  fontWeight: 800,
                                }}
                              >
                                ADMIN NOTE
                              </Typography>

                              <Typography sx={{ color: '#70551B', fontSize: 11, mt: 0.3 }}>
                                {transaction.adminNote}
                              </Typography>
                            </Box>
                          )}

                          <Typography sx={{ color: MUTED, fontSize: 10, mt: 0.7 }}>
                            {formatDate(transaction.createdAt)}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            textAlign: { xs: 'left', sm: 'right' },
                            minWidth: { sm: 130 },
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 19,
                              fontWeight: 900,
                              color: isWithdrawal
                                ? '#D92D45'
                                : isDeposit
                                  ? GREEN
                                  : TEXT,
                            }}
                          >
                            {isWithdrawal ? '-' : isDeposit ? '+' : ''}
                            {money(amount, currency)}
                          </Typography>

                          <Typography sx={{ color: MUTED, fontSize: 10, mt: 0.4 }}>
                            {currency}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  icon,
}) => {
  return (
    <Card
      sx={{
        borderRadius: 3,
        color: TEXT,
        backgroundColor: '#FFFFFF',
        border: `1px solid ${BORDER}`,
        boxShadow: '0 5px 22px rgba(23,37,29,0.045)',
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box>
            <Typography
              sx={{
                color: MUTED,
                fontSize: 10,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: 0.7,
              }}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                mt: 1,
                fontSize: 24,
                fontWeight: 900,
                color: TEXT,
              }}
            >
              {value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: GREEN,
              backgroundColor: PALE_GREEN,
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default AccountStatement;
