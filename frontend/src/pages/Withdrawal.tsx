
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
  TextField,
  Typography,
} from '@mui/material';
import {
  AccountBalanceWallet as WalletIcon,
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
const GREEN = '#00843D';
const DARK_GREEN = '#006B32';
const BACKGROUND = '#F6F8F3';
const BORDER = '#E9EDE5';

interface BalanceData {
  availableBalance?: number | string;
  currency?: string;
}

const Withdrawal: React.FC = () => {
  const navigate = useNavigate();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [identityDocumentNumber, setIdentityDocumentNumber] = useState('');
  const [withdrawalCode, setWithdrawalCode] = useState('');

  const [availableBalance, setAvailableBalance] = useState(0);
  const [currency, setCurrency] = useState('USD');

  const [loadingBalance, setLoadingBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactionReference, setTransactionReference] = useState('');

  const loadBalance = async () => {
    try {
      const response = await apiClient.get('/wallet/balance');
      const data: BalanceData = response.data || {};

      setAvailableBalance(Number(data.availableBalance) || 0);
      setCurrency(data.currency || 'USD');
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Unable to load your available balance. Please try again.'
      );
    } finally {
      setLoadingBalance(false);
    }
  };

  useEffect(() => {
    loadBalance();
  }, []);

  const formatMoney = (value: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
      }).format(value);
    } catch {
      return `${currency} ${value.toFixed(2)}`;
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setTransactionReference('');

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setError('The minimum withdrawal amount is 10.');
      return;
    }

    if (numericAmount > availableBalance) {
      setError('Your withdrawal amount exceeds your available balance.');
      return;
    }

    if (!method.trim()) {
      setError('Please enter your withdrawal method.');
      return;
    }

    if (!identityDocumentNumber.trim()) {
      setError('Please enter your verified identity document number.');
      return;
    }

    if (withdrawalCode.trim().length < 4 || withdrawalCode.trim().length > 100) {
      setError('Please enter a valid withdrawal authorization code.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiClient.post('/wallet/withdraw', {
        amount: numericAmount,
        method: method.trim(),
        identityDocumentNumber: identityDocumentNumber.trim(),
        withdrawalCode: withdrawalCode.trim(),
      });

      setSuccess(
        response.data?.message ||
          'Your withdrawal request has been submitted successfully.'
      );

      setTransactionReference(
        response.data?.transaction?.transactionReference ||
          response.data?.transaction?.reference ||
          ''
      );

      setAmount('');
      setWithdrawalCode('');

      // Refresh the balance after the backend reserves the withdrawal amount.
      try {
        const balanceResponse = await apiClient.get('/wallet/balance');
        const balanceData: BalanceData = balanceResponse.data || {};

        setAvailableBalance(Number(balanceData.availableBalance) || 0);
        setCurrency(balanceData.currency || currency);
      } catch {
        // The withdrawal was already submitted successfully.
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Withdrawal could not be submitted. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: BACKGROUND,
        py: { xs: 3, md: 5 },
      }}
    >
      <Container maxWidth="sm">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/wallet')}
          sx={{
            color: DARK_GREEN,
            fontWeight: 700,
            mb: 3,
            textTransform: 'none',
          }}
        >
          Back to Wallet
        </Button>

        <Stack spacing={2.5}>
          <Box>
            <Typography
              variant="overline"
              sx={{
                color: GREEN,
                fontWeight: 800,
                letterSpacing: 1.5,
              }}
            >
              GLOBAL DIGITAL MARKET
            </Typography>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: '#172018',
                mt: 0.5,
              }}
            >
              Withdraw Funds
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Submit a withdrawal request from your available wallet balance.
            </Typography>
          </Box>

          <Card
            elevation={0}
            sx={{
              border: `1px solid ${BORDER}`,
              borderRadius: 3,
              background: '#FFFFFF',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    backgroundColor: '#EAF5EE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <WalletIcon sx={{ color: GREEN, fontSize: 27 }} />
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Available Balance
                  </Typography>

                  {loadingBalance ? (
                    <CircularProgress size={22} sx={{ color: GREEN }} />
                  ) : (
                    <Typography
                      variant="h5"
                      sx={{ color: DARK_GREEN, fontWeight: 800 }}
                    >
                      {formatMoney(availableBalance)}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Alert severity="info">
            Withdrawals require approved identity verification and an active
            authorization code issued by the administrator. Your withdrawal
            amount will be reserved while the request is reviewed.
          </Alert>

          {error && <Alert severity="error">{error}</Alert>}

          {success && (
            <Alert severity="success">
              <Typography fontWeight={700}>{success}</Typography>

              {transactionReference && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Transaction Reference: {transactionReference}
                </Typography>
              )}
            </Alert>
          )}

          <Card
            elevation={0}
            sx={{
              border: `1px solid ${BORDER}`,
              borderRadius: 3,
              background: '#FFFFFF',
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 800, color: '#172018' }}
                  >
                    Withdrawal Details
                  </Typography>

                  <TextField
                    fullWidth
                    label="Withdrawal Amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    inputProps={{
                      min: 10,
                      max: availableBalance,
                      step: '0.01',
                    }}
                    helperText="Minimum withdrawal amount: 10"
                    required
                  />

                  <TextField
                    fullWidth
                    label="Withdrawal Method"
                    placeholder="e.g. Bank Transfer"
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    required
                  />

                  <TextField
                    fullWidth
                    label="Verified Identity Document Number"
                    placeholder="Enter your approved document number"
                    value={identityDocumentNumber}
                    onChange={(e) =>
                      setIdentityDocumentNumber(e.target.value)
                    }
                    required
                  />

                  <TextField
                    fullWidth
                    label="Withdrawal Authorization Code"
                    type="password"
                    value={withdrawalCode}
                    onChange={(e) => setWithdrawalCode(e.target.value)}
                    helperText="Enter the active authorization code issued by the administrator."
                    autoComplete="off"
                    required
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={submitting || loadingBalance}
                    startIcon={
                      submitting ? (
                        <CircularProgress size={19} color="inherit" />
                      ) : (
                        <SendIcon />
                      )
                    }
                    sx={{
                      py: 1.5,
                      borderRadius: 2,
                      backgroundColor: GREEN,
                      fontWeight: 800,
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: DARK_GREEN,
                      },
                    }}
                  >
                    {submitting ? 'Submitting Request...' : 'Submit Withdrawal'}
                  </Button>

                  <Button
                    fullWidth
                    onClick={() => navigate('/wallet')}
                    sx={{
                      color: DARK_GREEN,
                      fontWeight: 700,
                      textTransform: 'none',
                    }}
                  >
                    Cancel
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
};

export default Withdrawal;
