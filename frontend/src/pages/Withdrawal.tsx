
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
  InputLabel,
  MenuItem,
  Select,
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

interface PaymentMethod {
  id: string;
  name: string;
  type: string;
}

interface PayoutDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  cryptoSymbol: string;
  network: string;
  walletAddress: string;
  provider: string;
  mobileNumber: string;
  otherDetails: string;
}

const emptyPayoutDetails: PayoutDetails = {
  bankName: '',
  accountName: '',
  accountNumber: '',
  cryptoSymbol: '',
  network: '',
  walletAddress: '',
  provider: '',
  mobileNumber: '',
  otherDetails: '',
};

const Withdrawal: React.FC = () => {
  const navigate = useNavigate();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');

  const [payoutDetails, setPayoutDetails] =
    useState<PayoutDetails>(emptyPayoutDetails);

  const [identityDocumentNumber, setIdentityDocumentNumber] =
    useState('');

  const [withdrawalCode, setWithdrawalCode] = useState('');

  const [availableBalance, setAvailableBalance] = useState(0);
  const [currency, setCurrency] = useState('USD');

  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>([]);

  const [loadingMethods, setLoadingMethods] = useState(true);
  const [methodsError, setMethodsError] = useState('');

  const [loadingBalance, setLoadingBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactionReference, setTransactionReference] =
    useState('');

  const selectedMethod = paymentMethods.find(
    (item) => item.id === method
  );

  const selectedMethodType =
    selectedMethod?.type?.toUpperCase() || '';

  // UPDATE CUSTOMER PAYOUT DETAILS

  const updatePayoutDetail = (
    field: keyof PayoutDetails,
    value: string
  ) => {
    setPayoutDetails((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // LOAD BALANCE

  const loadBalance = async () => {
    try {
      const response = await apiClient.get('/wallet/balance');

      const data: BalanceData = response.data || {};

      setAvailableBalance(
        Number(data.availableBalance) || 0
      );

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

  // LOAD ACTIVE WITHDRAWAL METHODS

  const loadPaymentMethods = async () => {
    try {
      setLoadingMethods(true);
      setMethodsError('');

      const response = await apiClient.get(
        '/wallet/withdrawal-methods'
      );

      const methods = response.data?.paymentMethods;

      if (!Array.isArray(methods)) {
        throw new Error(
          'Invalid withdrawal methods response.'
        );
      }

      setPaymentMethods(methods);

      setMethod(
        methods.length > 0 ? methods[0].id : ''
      );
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

  // VALIDATE CUSTOMER PAYOUT DETAILS

  const validatePayoutDetails = (): string | null => {
    if (!selectedMethod) {
      return 'Please select an available withdrawal method.';
    }

    if (selectedMethodType === 'BANK') {
      if (
        !payoutDetails.bankName.trim() ||
        !payoutDetails.accountName.trim() ||
        !payoutDetails.accountNumber.trim()
      ) {
        return 'Please complete your bank name, account name and account number.';
      }
    } else if (selectedMethodType === 'CRYPTO') {
      if (
        !payoutDetails.cryptoSymbol.trim() ||
        !payoutDetails.network.trim() ||
        !payoutDetails.walletAddress.trim()
      ) {
        return 'Please complete your cryptocurrency, network and wallet address.';
      }
    } else if (selectedMethodType === 'MOBILE_MONEY') {
      if (
        !payoutDetails.provider.trim() ||
        !payoutDetails.mobileNumber.trim()
      ) {
        return 'Please enter your mobile money provider and phone number.';
      }
    } else if (selectedMethodType === 'OTHER') {
      if (!payoutDetails.otherDetails.trim()) {
        return 'Please enter your receiving details.';
      }
    } else {
      return 'This withdrawal method has an unsupported type. Please contact support.';
    }

    return null;
  };

  // GET ONLY THE DETAILS REQUIRED FOR THE SELECTED METHOD

  const getPayoutDetails = () => {
    switch (selectedMethodType) {
      case 'BANK':
        return {
          bankName: payoutDetails.bankName.trim(),
          accountName: payoutDetails.accountName.trim(),
          accountNumber: payoutDetails.accountNumber.trim(),
        };

      case 'CRYPTO':
        return {
          cryptoSymbol: payoutDetails.cryptoSymbol.trim(),
          network: payoutDetails.network.trim(),
          walletAddress: payoutDetails.walletAddress.trim(),
        };

      case 'MOBILE_MONEY':
        return {
          provider: payoutDetails.provider.trim(),
          mobileNumber: payoutDetails.mobileNumber.trim(),
        };

      case 'OTHER':
        return {
          otherDetails: payoutDetails.otherDetails.trim(),
        };

      default:
        return {};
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

    const payoutError = validatePayoutDetails();

    if (payoutError) {
      setError(payoutError);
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
          paymentMethodId: selectedMethod!.id,
          payoutDetails: getPayoutDetails(),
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
      setPayoutDetails(emptyPayoutDetails);

      try {
        const balanceResponse = await apiClient.get(
          '/wallet/balance'
        );

        const balanceData: BalanceData =
          balanceResponse.data || {};

        setAvailableBalance(
          Number(balanceData.availableBalance) || 0
        );

        setCurrency(
          balanceData.currency || currency
        );
      } catch {
        // Withdrawal has already been submitted successfully.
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

  // CUSTOMER PAYOUT FORM

  const renderPayoutFields = () => {
    if (!selectedMethod) return null;

    return (
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: `1px solid ${BORDER}`,
          background: '#F9FCF8',
        }}
      >
        <Typography
          fontWeight={800}
          fontSize={16}
          mb={0.5}
        >
          Your Receiving Details
        </Typography>

        <Typography
          fontSize={13}
          color="text.secondary"
          mb={2}
        >
          Enter the account or wallet details where you want
          to receive your withdrawal.
        </Typography>

        <Stack spacing={2}>
          {selectedMethodType === 'BANK' && (
            <>
              <TextField
                fullWidth
                label="Bank Name"
                placeholder="Enter your bank name"
                value={payoutDetails.bankName}
                onChange={(e) =>
                  updatePayoutDetail(
                    'bankName',
                    e.target.value
                  )
                }
                required
              />

              <TextField
                fullWidth
                label="Account Name"
                placeholder="Enter the account holder's name"
                value={payoutDetails.accountName}
                onChange={(e) =>
                  updatePayoutDetail(
                    'accountName',
                    e.target.value
                  )
                }
                required
              />

              <TextField
                fullWidth
                label="Account Number"
                placeholder="Enter your account number"
                value={payoutDetails.accountNumber}
                onChange={(e) =>
                  updatePayoutDetail(
                    'accountNumber',
                    e.target.value
                  )
                }
                inputProps={{ maxLength: 50 }}
                required
              />
            </>
          )}

          {selectedMethodType === 'CRYPTO' && (
            <>
              <TextField
                fullWidth
                label="Cryptocurrency"
                placeholder="e.g. USDT, BTC, ETH"
                value={payoutDetails.cryptoSymbol}
                onChange={(e) =>
                  updatePayoutDetail(
                    'cryptoSymbol',
                    e.target.value
                  )
                }
                required
              />

              <TextField
                fullWidth
                label="Network"
                placeholder="e.g. TRC20, ERC20, BEP20"
                value={payoutDetails.network}
                onChange={(e) =>
                  updatePayoutDetail(
                    'network',
                    e.target.value
                  )
                }
                required
              />

              <TextField
                fullWidth
                label="Wallet Address"
                placeholder="Enter your receiving wallet address"
                value={payoutDetails.walletAddress}
                onChange={(e) =>
                  updatePayoutDetail(
                    'walletAddress',
                    e.target.value
                  )
                }
                multiline
                minRows={2}
                required
              />
            </>
          )}

          {selectedMethodType === 'MOBILE_MONEY' && (
            <>
              <TextField
                fullWidth
                label="Mobile Money Provider"
                placeholder="Enter your provider"
                value={payoutDetails.provider}
                onChange={(e) =>
                  updatePayoutDetail(
                    'provider',
                    e.target.value
                  )
                }
                required
              />

              <TextField
                fullWidth
                label="Mobile Money Number"
                placeholder="Enter your receiving phone number"
                value={payoutDetails.mobileNumber}
                onChange={(e) =>
                  updatePayoutDetail(
                    'mobileNumber',
                    e.target.value
                  )
                }
                required
              />
            </>
          )}

          {selectedMethodType === 'OTHER' && (
            <TextField
              fullWidth
              label="Receiving Details"
              placeholder="Enter your receiving or payout details"
              value={payoutDetails.otherDetails}
              onChange={(e) =>
                updatePayoutDetail(
                  'otherDetails',
                  e.target.value
                )
              }
              multiline
              minRows={3}
              required
            />
          )}

          {![
            'BANK',
            'CRYPTO',
            'MOBILE_MONEY',
            'OTHER',
          ].includes(selectedMethodType) && (
            <Alert severity="warning">
              This withdrawal method is not supported by the
              customer payout form. Please contact support.
            </Alert>
          )}
        </Stack>
      </Box>
    );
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

            <Typography
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              Submit a withdrawal request from your available
              wallet balance.
            </Typography>
          </Box>

          {/* AVAILABLE BALANCE */}

          <Card
            elevation={0}
            sx={{
              border: `1px solid ${BORDER}`,
              borderRadius: 3,
              background: '#FFFFFF',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
              >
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
                  <WalletIcon
                    sx={{ color: GREEN, fontSize: 27 }}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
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
            Withdrawals require approved identity verification
            and an active authorization code issued by the
            administrator. Your withdrawal amount will be
            reserved while the request is reviewed.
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
                <Typography
                  variant="body2"
                  sx={{ mt: 1 }}
                >
                  Transaction Reference:{' '}
                  {transactionReference}
                </Typography>
              )}
            </Alert>
          )}

          {/* WITHDRAWAL FORM */}

          <Card
            elevation={0}
            sx={{
              border: `1px solid ${BORDER}`,
              borderRadius: 3,
              background: '#FFFFFF',
            }}
          >
            <CardContent
              sx={{ p: { xs: 2.5, sm: 3 } }}
            >
              <Box
                component="form"
                onSubmit={handleSubmit}
              >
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
                    onChange={(e) =>
                      setAmount(e.target.value)
                    }
                    inputProps={{
                      min: 10,
                      max: availableBalance,
                      step: '0.01',
                    }}
                    helperText="Minimum withdrawal amount: 10"
                    required
                  />

                  {/* WITHDRAWAL METHOD DROPDOWN */}

                  <FormControl fullWidth required>
                    <InputLabel id="withdrawal-method-label">
                      Withdrawal Method
                    </InputLabel>

                    {loadingMethods ? (
                      <Box py={2}>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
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
                      </Box>
                    ) : methodsError ? (
                      <Alert severity="error">
                        {methodsError}
                      </Alert>
                    ) : paymentMethods.length === 0 ? (
                      <Alert severity="warning">
                        No active withdrawal methods are
                        currently available. Please contact
                        support or try again later.
                      </Alert>
                    ) : (
                      <Select
                        labelId="withdrawal-method-label"
                        value={method}
                        label="Withdrawal Method"
                        onChange={(e) => {
                          setMethod(e.target.value);
                          setPayoutDetails(
                            emptyPayoutDetails
                          );
                          setError('');
                          setSuccess('');
                          setTransactionReference('');
                        }}
                      >
                        {paymentMethods.map((item) => (
                          <MenuItem
                            key={item.id}
                            value={item.id}
                          >
                            {item.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  </FormControl>

                  {/* CUSTOMER'S OWN RECEIVING DETAILS */}

                  {renderPayoutFields()}

                  <TextField
                    fullWidth
                    label="Verified Identity Document Number"
                    placeholder="Enter your approved document number"
                    value={identityDocumentNumber}
                    onChange={(e) =>
                      setIdentityDocumentNumber(
                        e.target.value
                      )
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
