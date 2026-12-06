
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  AccountBalanceWallet as WalletIcon,
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  ContentCopy as CopyIcon,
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

interface PaymentMethod {
  id: string;
  name: string;
  type?: string;
  currency?: string;
  details?: string;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  walletAddress?: string;
  instructions?: string;
  logoUrl?: string;
  qrCodeUrl?: string;
  cryptoSymbol?: string;
  network?: string;
}

const Withdrawal: React.FC = () => {
  const navigate = useNavigate();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [identityDocumentNumber, setIdentityDocumentNumber] = useState('');
  const [withdrawalCode, setWithdrawalCode] = useState('');

  const [availableBalance, setAvailableBalance] = useState(0);
  const [currency, setCurrency] = useState('USD');

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [methodsError, setMethodsError] = useState('');

  const [loadingBalance, setLoadingBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactionReference, setTransactionReference] = useState('');

  const selectedMethod = paymentMethods.find(
    (item) => item.id === method
  );

  // LOAD BALANCE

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

  // LOAD ADMIN WITHDRAWAL METHODS

  const loadPaymentMethods = async () => {
    try {
      setLoadingMethods(true);
      setMethodsError('');

      const response = await apiClient.get(
        '/wallet/withdrawal-methods'
      );

      const methods = response.data?.paymentMethods;

      if (!Array.isArray(methods)) {
        throw new Error('Invalid withdrawal methods response.');
      }

      setPaymentMethods(methods);
      setMethod(methods.length > 0 ? methods[0].id : '');
    } catch (err: any) {
      setMethodsError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load withdrawal methods.'
      );
    } finally {
      setLoadingMethods(false);
    }
  };

  useEffect(() => {
    loadBalance();
    loadPaymentMethods();
  }, []);

  // FORMAT MONEY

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

  // COPY PAYMENT DETAILS

  const copyDetails = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setSuccess('Payment details copied successfully.');
      setError('');
    } catch {
      setError(
        'Unable to copy automatically. Please select and copy the details.'
      );
    }
  };

  // SUBMIT WITHDRAWAL

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setTransactionReference('');

    const numericAmount = Number(amount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 10
    ) {
      setError('The minimum withdrawal amount is 10.');
      return;
    }

    if (numericAmount > availableBalance) {
      setError(
        'Your withdrawal amount exceeds your available balance.'
      );
      return;
    }

    if (!selectedMethod) {
      setError('Please select an available withdrawal method.');
      return;
    }

    if (!identityDocumentNumber.trim()) {
      setError(
        'Please enter your verified identity document number.'
      );
      return;
    }

    if (
      withdrawalCode.trim().length < 4 ||
      withdrawalCode.trim().length > 100
    ) {
      setError(
        'Please enter a valid withdrawal authorization code.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiClient.post(
        '/wallet/withdraw',
        {
          amount: numericAmount,
          method: selectedMethod.name,
          identityDocumentNumber:
            identityDocumentNumber.trim(),
          withdrawalCode: withdrawalCode.trim(),
        }
      );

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

      try {
        const balanceResponse = await apiClient.get(
          '/wallet/balance'
        );

        const balanceData: BalanceData =
          balanceResponse.data || {};

        setAvailableBalance(
          Number(balanceData.availableBalance) || 0
        );

        setCurrency(balanceData.currency || currency);
      } catch {
        // The withdrawal was already submitted successfully.
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Withdrawal could not be submitted. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // PAYMENT DETAIL ROW

  const DetailRow = ({
    label,
    value,
  }: {
    label: string;
    value?: string;
  }) => {
    if (!value) return null;

    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          py: 1.2,
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Box flex={1} minWidth={0}>
          <Typography
            fontSize={11}
            color="text.secondary"
            fontWeight={700}
          >
            {label}
          </Typography>

          <Typography
            fontSize={14}
            fontWeight={700}
            sx={{ wordBreak: 'break-word' }}
          >
            {value}
          </Typography>
        </Box>

        <Button
          size="small"
          onClick={() => copyDetails(value)}
          startIcon={<CopyIcon />}
          sx={{
            color: GREEN,
            textTransform: 'none',
            fontWeight: 700,
          }}
        >
          Copy
        </Button>
      </Box>
    );
  };

  // PAYMENT METHOD OPTION

  const PaymentMethodOption = ({
    item,
  }: {
    item: PaymentMethod;
  }) => (
    <FormControlLabel
      key={item.id}
      value={item.id}
      control={
        <Radio
          sx={{
            color: GREEN,
            '&.Mui-checked': {
              color: GREEN,
            },
          }}
        />
      }
      label={
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ py: 0.5 }}
        >
          {item.logoUrl && (
            <Box
              component="img"
              src={item.logoUrl}
              alt={`${item.name} logo`}
              sx={{
                width: 42,
                height: 42,
                objectFit: 'contain',
                borderRadius: 1.5,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${BORDER}`,
                p: 0.5,
              }}
            />
          )}

          <Box>
            <Typography fontWeight={800} fontSize={14}>
              {item.name}
            </Typography>

            <Typography
              fontSize={12}
              color="text.secondary"
            >
              {[item.cryptoSymbol, item.network, item.currency]
                .filter(Boolean)
                .join(' • ')}
            </Typography>
          </Box>
        </Stack>
      }
      sx={{
        mx: 0,
        mb: 0.8,
        px: 1,
        py: 0.5,
        border: `1px solid ${
          method === item.id ? GREEN : BORDER
        }`,
        borderRadius: 2,
        background:
          method === item.id ? '#EDF7EF' : '#FFFFFF',
        alignItems: 'center',
      }}
    />
  );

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
                    <CircularProgress
                      size={22}
                      sx={{ color: GREEN }}
                    />
                  ) : (
                    <Typography
                      variant="h5"
                      sx={{
                        color: DARK_GREEN,
                        fontWeight: 800,
                      }}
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

          {error && (
            <Alert severity="error">{error}</Alert>
          )}

          {success && (
            <Alert severity="success">
              <Typography fontWeight={700}>
                {success}
              </Typography>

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
                    sx={{
                      fontWeight: 800,
                      color: '#172018',
                    }}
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

                  <FormControl>
                    <Typography
                      fontWeight={800}
                      fontSize={14}
                      mb={1}
                    >
                      Select Withdrawal Method
                    </Typography>

                    {loadingMethods ? (
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        py={2}
                      >
                        <CircularProgress
                          size={21}
                          sx={{ color: GREEN }}
                        />
                        <Typography
                          fontSize={13}
                          color="text.secondary"
                        >
                          Loading withdrawal methods...
                        </Typography>
                      </Stack>
                    ) : methodsError ? (
                      <Alert severity="error">
                        {methodsError}
                      </Alert>
                    ) : paymentMethods.length === 0 ? (
                      <Alert severity="warning">
                        No active withdrawal methods are currently available.
                        Please contact support or try again later.
                      </Alert>
                    ) : (
                      <RadioGroup
                        value={method}
                        onChange={(e) => {
                          setMethod(e.target.value);
                          setSuccess('');
                        }}
                      >
                        {paymentMethods.map((item) => (
                          <PaymentMethodOption
                            key={item.id}
                            item={item}
                          />
                        ))}
                      </RadioGroup>
                    )}
                  </FormControl>

                  {selectedMethod && (
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        border: `1px solid ${BORDER}`,
                        background: '#F9FCF8',
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        mb={2}
                      >
                        {selectedMethod.logoUrl && (
                          <Box
                            component="img"
                            src={selectedMethod.logoUrl}
                            alt={`${selectedMethod.name} logo`}
                            sx={{
                              width: 54,
                              height: 54,
                              objectFit: 'contain',
                              borderRadius: 2,
                              border: `1px solid ${BORDER}`,
                              background: '#FFFFFF',
                              p: 0.5,
                            }}
                          />
                        )}

                        <Box>
                          <Typography fontWeight={800} fontSize={16}>
                            Withdrawal Payment Details
                          </Typography>

                          <Typography
                            fontSize={12}
                            color="text.secondary"
                          >
                            {selectedMethod.name}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack spacing={0}>
                        <DetailRow
                          label="Method"
                          value={selectedMethod.name}
                        />

                        <DetailRow
                          label="Bank Name"
                          value={selectedMethod.bankName}
                        />

                        <DetailRow
                          label="Account Name"
                          value={selectedMethod.accountName}
                        />

                        <DetailRow
                          label="Account Number"
                          value={selectedMethod.accountNumber}
                        />

                        <DetailRow
                          label="Wallet Address"
                          value={selectedMethod.walletAddress}
                        />

                        <DetailRow
                          label="Cryptocurrency"
                          value={selectedMethod.cryptoSymbol}
                        />

                        <DetailRow
                          label="Network"
                          value={selectedMethod.network}
                        />

                        <DetailRow
                          label="Currency"
                          value={selectedMethod.currency}
                        />

                        <DetailRow
                          label="Additional Details"
                          value={selectedMethod.details}
                        />
                      </Stack>

                      {selectedMethod.qrCodeUrl && (
                        <Box
                          sx={{
                            mt: 2.5,
                            p: 2,
                            background: '#FFFFFF',
                            border: `1px solid ${BORDER}`,
                            borderRadius: 2,
                            textAlign: 'center',
                          }}
                        >
                          <Typography
                            fontWeight={800}
                            fontSize={13}
                            mb={1.5}
                          >
                            Withdrawal QR Code
                          </Typography>

                          <Box
                            component="img"
                            src={selectedMethod.qrCodeUrl}
                            alt={`${selectedMethod.name} QR code`}
                            sx={{
                              width: '100%',
                              maxWidth: 220,
                              maxHeight: 220,
                              objectFit: 'contain',
                              borderRadius: 2,
                            }}
                          />

                          <Button
                            size="small"
                            startIcon={<CopyIcon />}
                            onClick={() =>
                              copyDetails(selectedMethod.qrCodeUrl!)
                            }
                            sx={{
                              display: 'flex',
                              mx: 'auto',
                              mt: 1,
                              color: GREEN,
                              textTransform: 'none',
                              fontWeight: 700,
                            }}
                          >
                            Copy QR Image Link
                          </Button>
                        </Box>
                      )}

                      {selectedMethod.instructions && (
                        <Box
                          sx={{
                            mt: 2,
                            p: 2,
                            background: '#EDF7EF',
                            borderRadius: 2,
                          }}
                        >
                          <Typography
                            fontWeight={800}
                            fontSize={12}
                            color={DARK_GREEN}
                            mb={0.5}
                          >
                            ADMIN WITHDRAWAL INSTRUCTIONS
                          </Typography>

                          <Typography
                            fontSize={13}
                            sx={{
                              whiteSpace: 'pre-wrap',
                              lineHeight: 1.7,
                            }}
                          >
                            {selectedMethod.instructions}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}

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
                    onChange={(e) =>
                      setWithdrawalCode(e.target.value)
                    }
                    helperText="Enter the active authorization code issued by the administrator."
                    autoComplete="off"
                    required
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={
                      submitting ||
                      loadingBalance ||
                      loadingMethods ||
                      !!methodsError ||
                      paymentMethods.length === 0 ||
                      !selectedMethod ||
                      !!transactionReference
                    }
                    startIcon={
                      submitting ? (
                        <CircularProgress
                          size={19}
                          color="inherit"
                        />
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
                    {submitting
                      ? 'Submitting Request...'
                      : 'Submit Withdrawal'}
                  </Button>

                  <Button
                    fullWidth
                    onClick={() => navigate('/wallet')}
                    disabled={submitting}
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
