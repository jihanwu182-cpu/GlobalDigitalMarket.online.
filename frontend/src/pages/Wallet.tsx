
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';

interface WalletData {
  balance: number;
  deposit: number;
  profits: number;
  availableBalance: number;
  bonus: number;
  referrerBonus: number;
  currency: string;
}

interface Transaction {
  id: string | number;
  transactionReference?: string;
  transactionType?: string;
  amount: number;
  status: string;
  paymentMethod?: string;
  description?: string;
  proofOfPaymentUrl?: string | null;
  adminNote?: string | null;
  createdAt?: string;
}

const GREEN = '#00843D';
const DARK_GREEN = '#006B32';
const BACKGROUND = '#F6F8F3';
const BORDER = '#E9EDE5';

const Wallet: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [wallet, setWallet] = useState<WalletData>({
    balance: 0,
    deposit: 0,
    profits: 0,
    availableBalance: 0,
    bonus: 0,
    referrerBonus: 0,
    currency: 'USD',
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  // FORMAT MONEY

  const formatMoney = (value: number) => {
    const currency = wallet.currency || 'USD';

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number(value || 0));
    } catch {
      return `${currency} ${Number(value || 0).toFixed(2)}`;
    }
  };

  // LOAD WALLET DATA

  const loadWallet = async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const [balanceResponse, transactionResponse] =
        await Promise.all([
          apiClient.get('/wallet/balance'),
          apiClient.get('/wallet/transactions'),
        ]);

      const data = balanceResponse.data || {};

      setWallet({
        balance: Number(data.balance) || 0,
        deposit: Number(data.deposit) || 0,
        profits: Number(data.profits) || 0,
        availableBalance: Number(data.availableBalance) || 0,
        bonus: Number(data.bonus) || 0,
        referrerBonus: Number(data.referrerBonus) || 0,
        currency: data.currency || 'USD',
      });

      const serverTransactions =
        transactionResponse.data?.transactions;

      setTransactions(
        Array.isArray(serverTransactions)
          ? serverTransactions
          : []
      );

    } catch (error: any) {
      console.error('WALLET LOAD ERROR:', error);

      setErrorMessage(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Unable to load wallet information. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  // TRANSACTION STATUS COLOR

  const getStatusColor = (
    status: string
  ): 'success' | 'warning' | 'error' | 'default' => {
    const value = String(status || '').toUpperCase();

    if (
      ['COMPLETED', 'APPROVED', 'SUCCESS'].includes(value)
    ) {
      return 'success';
    }

    if (
      ['FAILED', 'REJECTED', 'CANCELLED'].includes(value)
    ) {
      return 'error';
    }

    if (
      ['PENDING', 'PROCESSING'].includes(value)
    ) {
      return 'warning';
    }

    return 'default';
  };

  // FORMAT DATE

  const formatDate = (value?: string) => {
    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // ACCOUNT SUMMARY

  const summaryCards = [
    { title: 'Total Deposits', value: wallet.deposit },
    { title: 'Profits', value: wallet.profits },
    { title: 'Bonus', value: wallet.bonus },
    { title: 'Referral Bonus', value: wallet.referrerBonus },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: BACKGROUND,
        color: '#172018',
        pb: 6,
      }}
    >

      {/* HEADER */}

      <Box
        sx={{
          background: '#FFFFFF',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Container maxWidth="xl" sx={{ py: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              <Typography fontSize={22} fontWeight={800}>
                Global Digital Market
              </Typography>

              <Typography
                fontSize={11}
                color="text.secondary"
                fontWeight={700}
              >
                CUSTOMER WALLET
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
            >
              <Button
                onClick={loadWallet}
                disabled={loading}
                startIcon={<RefreshIcon />}
                sx={{
                  color: GREEN,
                  textTransform: 'none',
                  fontWeight: 700,
                }}
              >
                Refresh
              </Button>

              <Button
                onClick={() => navigate('/dashboard')}
                sx={{
                  color: GREEN,
                  textTransform: 'none',
                  fontWeight: 700,
                }}
              >
                Dashboard
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container
        maxWidth="xl"
        sx={{ py: { xs: 3, md: 5 } }}
      >

        {/* PAGE TITLE */}

        <Box mb={3}>
          <Typography
            fontSize={{ xs: 30, md: 38 }}
            fontWeight={800}
          >
            My Wallet
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            View your account balance and transaction activity.
          </Typography>
        </Box>

        {/* ERROR */}

        {errorMessage && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            onClose={() => setErrorMessage('')}
          >
            {errorMessage}
          </Alert>
        )}

        {/* AVAILABLE BALANCE - WHITE CARD */}

        <Card
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 3,
            background: '#FFFFFF',
            border: `1px solid ${BORDER}`,
            boxShadow: 'none',
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={3}
            >
              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                >
                  <AccountBalanceWalletIcon
                    sx={{ color: GREEN }}
                  />

                  <Typography
                    fontWeight={700}
                    fontSize={13}
                    color="text.secondary"
                  >
                    AVAILABLE WALLET BALANCE
                  </Typography>
                </Stack>

                <Typography
                  fontSize={{ xs: 32, md: 42 }}
                  fontWeight={800}
                  color={DARK_GREEN}
                  mt={1}
                >
                  {loading
                    ? 'Loading...'
                    : formatMoney(wallet.availableBalance)}
                </Typography>

                <Typography
                  fontSize={13}
                  color="text.secondary"
                >
                  Currency: {wallet.currency}
                </Typography>
              </Box>

              {/* WALLET ACTIONS */}

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                width={{ xs: '100%', md: 'auto' }}
              >
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/deposit')}
                  sx={{
                    background: GREEN,
                    color: '#FFFFFF',
                    px: 3,
                    py: 1.4,
                    fontWeight: 800,
                    textTransform: 'none',
                    '&:hover': {
                      background: DARK_GREEN,
                    },
                  }}
                >
                  Deposit
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<SendIcon />}
                  onClick={() => navigate('/withdrawal')}
                  sx={{
                    color: GREEN,
                    borderColor: GREEN,
                    px: 3,
                    py: 1.4,
                    fontWeight: 800,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: DARK_GREEN,
                      background: '#EDF7EF',
                    },
                  }}
                >
                  Withdraw
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* ACCOUNT SUMMARY */}

        <Typography
          fontSize={21}
          fontWeight={800}
          mb={2}
        >
          Account Summary
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr 1fr',
              md: 'repeat(4, 1fr)',
            },
            gap: 2,
            mb: 4,
          }}
        >
          {summaryCards.map((item) => (
            <Card
              key={item.title}
              elevation={0}
              sx={{
                borderRadius: 3,
                border: `1px solid ${BORDER}`,
                boxShadow: 'none',
                background: '#FFFFFF',
              }}
            >
              <CardContent>
                <Typography
                  color="text.secondary"
                  fontSize={12}
                  fontWeight={700}
                >
                  {item.title.toUpperCase()}
                </Typography>

                <Typography
                  fontSize={{ xs: 17, md: 22 }}
                  fontWeight={800}
                  color={DARK_GREEN}
                  mt={1}
                >
                  {loading ? '...' : formatMoney(item.value)}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* TRANSACTION HISTORY */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: `1px solid ${BORDER}`,
            boxShadow: 'none',
            background: '#FFFFFF',
          }}
        >
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1}
              mb={2}
            >
              <Box>
                <Typography
                  fontSize={21}
                  fontWeight={800}
                >
                  Transaction History
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={12}
                >
                  Your deposits and withdrawals
                </Typography>
              </Box>

              <Button
                onClick={loadWallet}
                disabled={loading}
                startIcon={<RefreshIcon />}
                sx={{
                  color: GREEN,
                  textTransform: 'none',
                  fontWeight: 700,
                }}
              >
                Refresh
              </Button>
            </Stack>

            {loading ? (
              <Box
                display="flex"
                justifyContent="center"
                py={5}
              >
                <CircularProgress sx={{ color: GREEN }} />
              </Box>
            ) : transactions.length === 0 ? (
              <Box textAlign="center" py={5}>
                <Typography color="text.secondary">
                  No transactions yet.
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={12}
                  mt={1}
                >
                  Your deposit and withdrawal activity will appear here.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {transactions.map((transaction) => {
                  const type = String(
                    transaction.transactionType || ''
                  ).toUpperCase();

                  const isDeposit = type === 'DEPOSIT';

                  return (
                    <Box
                      key={transaction.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: `1px solid ${BORDER}`,
                        background: '#FFFFFF',
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        spacing={1.5}
                      >
                        <Box>
                          <Typography fontWeight={800}>
                            {isDeposit ? 'Deposit' : 'Withdrawal'}
                          </Typography>

                          <Typography
                            color="text.secondary"
                            fontSize={12}
                          >
                            {transaction.paymentMethod || 'Account'}
                          </Typography>

                          <Typography
                            color="text.secondary"
                            fontSize={11}
                            mt={0.5}
                          >
                            {formatDate(transaction.createdAt)}
                          </Typography>

                          {transaction.transactionReference && (
                            <Typography
                              color="text.secondary"
                              fontSize={10}
                              mt={0.5}
                            >
                              Ref: {transaction.transactionReference}
                            </Typography>
                          )}

                          {transaction.adminNote && (
                            <Typography
                              color="warning.dark"
                              fontSize={12}
                              mt={1}
                            >
                              Admin note: {transaction.adminNote}
                            </Typography>
                          )}

                          {transaction.proofOfPaymentUrl && isDeposit && (
                            <Button
                              component="a"
                              href={transaction.proofOfPaymentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              sx={{
                                mt: 0.5,
                                color: GREEN,
                                textTransform: 'none',
                              }}
                            >
                              View Payment Proof
                            </Button>
                          )}
                        </Box>

                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={2}
                        >
                          <Typography
                            fontWeight={800}
                            color={
                              isDeposit ? GREEN : 'error.main'
                            }
                          >
                            {isDeposit ? '+' : '-'}
                            {formatMoney(
                              Number(transaction.amount) || 0
                            )}
                          </Typography>

                          <Chip
                            label={
                              transaction.status || 'PENDING'
                            }
                            color={getStatusColor(
                              transaction.status
                            )}
                            size="small"
                          />
                        </Stack>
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

export default Wallet;

