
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
  swiftCode: string;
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
  swiftCode: '',
  cryptoSymbol: '',
  network: '',
  walletAddress: '',
  provider: '',
  mobileNumber: '',
  otherDetails: '',
};

// CRYPTOCURRENCY NETWORK OPTIONS

const cryptoNetworks: Record<string, string[]> = {
  BTC: ['Bitcoin'],

  ETH: ['Ethereum (ERC20)', 'Arbitrum One', 'Optimism', 'Base'],

  USDT: [
    'Tron (TRC20)',
    'Ethereum (ERC20)',
    'BNB Smart Chain (BEP20)',
    'Polygon',
    'Solana',
    'Arbitrum One',
    'Optimism',
  ],

  USDC: [
    'Ethereum (ERC20)',
    'Solana',
    'Polygon',
    'Base',
    'Arbitrum One',
    'Optimism',
  ],

  BNB: ['BNB Smart Chain (BEP20)'],

  SOL: ['Solana'],

  XRP: ['XRP Ledger'],

  LTC: ['Litecoin'],
};

const cryptoAssets = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'USDT', name: 'Tether USD' },
  { symbol: 'USDC', name: 'USD Coin' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'XRP', name: 'XRP' },
  { symbol: 'LTC', name: 'Litecoin' },
];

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

  const availableNetworks =
    cryptoNetworks[payoutDetails.cryptoSymbol] || [];

  // UPDATE PAYOUT DETAILS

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
          'Unable to load your available balance.'
      );
    } finally {
      setLoadingBalance(false);
    }
  };

  // LOAD WITHDRAWAL METHODS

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

  // VALIDATE PAYOUT DETAILS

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

      const swiftCode = payoutDetails.swiftCode
        .trim()
        .toUpperCase();

      if (
        swiftCode &&
        !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(
          swiftCode
        )
      ) {
        return 'Please enter a valid 8 or 11 character SWIFT/BIC code.';
      }
    }

    else if (selectedMethodType === 'CRYPTO') {
      if (!payoutDetails.cryptoSymbol) {
        return 'Please select a cryptocurrency.';
      }

      if (!payoutDetails.network) {
        return 'Please select a cryptocurrency network.';
      }

      if (
        !availableNetworks.includes(payoutDetails.network)
      ) {
        return 'The selected network does not match the cryptocurrency.';
      }

      if (!payoutDetails.walletAddress.trim()) {
        return 'Please enter your receiving wallet address.';
      }
    }

    else if (selectedMethodType === 'MOBILE_MONEY') {
      if (
        !payoutDetails.provider.trim() ||
        !payoutDetails.mobileNumber.trim()
      ) {
        return 'Please enter your mobile money provider and phone number.';
      }
    }

    else if (selectedMethodType === 'OTHER') {
      if (!payoutDetails.otherDetails.trim()) {
        return 'Please enter your receiving details.';
      }
    }

    else {
      return 'Unsupported withdrawal method. Please contact support.';
    }

    return null;
  };

  // PREPARE PAYOUT DETAILS

  const getPayoutDetails = () => {
    switch (selectedMethodType) {
      case 'BANK':
        return {
          bankName: payoutDetails.bankName.trim(),
          accountName: payoutDetails.accountName.trim(),
          accountNumber: payoutDetails.accountNumber.trim(),
          swiftCode: payoutDetails.swiftCode
            .trim()
            .toUpperCase(),
        };

      case 'CRYPTO':
        return {
          cryptoSymbol: payoutDetails.cryptoSymbol,
          network: payoutDetails.network,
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

    if (
      numericAmount > availableBalance
    ) {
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

      const reference =
        response.data?.transaction?.transactionReference ||
        response.data?.transaction?.reference ||
        '';

      setTransactionReference(reference);

      setAmount('');
      setWithdrawalCode('');
      setPayoutDetails(emptyPayoutDetails);

      // REFRESH BALANCE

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
        // Submission already succeeded.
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

  // PAYOUT FORM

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
        <Typography fontWeight={800} fontSize={16} mb={0.5}>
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

          {/* BANK DETAILS */}

          {selectedMethodType === 'BANK' && (
            <>
              <TextField
                fullWidth
                label="Bank Name"
                placeholder="Enter your bank name"
                value={payoutDetails.bankName}
                onChange={(e) =>
                  updatePayoutDetail('bankName', e.target.value)
                }
                required
              />

              <TextField
                fullWidth
                label="Account Name"
                placeholder="Enter account holder's name"
                value={payoutDetails.accountName}
                onChange={(e) =>
                  updatePayoutDetail('accountName', e.target.value)
                }
                required
              />

              <TextField
                fullWidth
                label="Account Number"
                placeholder="Enter account number"
                value={payoutDetails.accountNumber}
                onChange={(e) =>
                  updatePayoutDetail('accountNumber', e.target.value)
                }
                inputProps={{ maxLength: 50 }}
                required
              />

              <TextField
                fullWidth
                label="SWIFT / BIC Code"
                placeholder="e.g. ABCDUS33 or ABCDUS33XXX"
                value={payoutDetails.swiftCode}
                onChange={(e) =>
                  updatePayoutDetail(
                    'swiftCode',
                    e.target.value.toUpperCase().replace(/\s/g, '')
                  )
                }
                inputProps={{
                  maxLength: 11,
                  style: { textTransform: 'uppercase' },
                }}
                helperText="Enter your bank's 8 or 11 character SWIFT/BIC code if required for your transfer."
              />
            </>
          )}

          {/* CRYPTOCURRENCY DETAILS */}

          {selectedMethodType === 'CRYPTO' && (
            <>
              <FormControl fullWidth required>
                <InputLabel id="crypto-asset-label">
                  Cryptocurrency
                </InputLabel>

                <Select
                  labelId="crypto-asset-label"
                  label="Cryptocurrency"
                  value={payoutDetails.cryptoSymbol}
                  onChange={(e) => {
                    setPayoutDetails((previous) => ({
                      ...previous,
                      cryptoSymbol: e.target.value,
                      network: '',
                      walletAddress: '',
                    }));
                  }}
                >
                  {cryptoAssets.map((asset) => (
                    <MenuItem
                      key={asset.symbol}
                      value={asset.symbol}
                    >
                      {asset.name} ({asset.symbol})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                required
                disabled={!payoutDetails.cryptoSymbol}
              >
                <InputLabel id="crypto-network-label">
                  Network
                </InputLabel>

                <Select
                  labelId="crypto-network-label"
                  label="Network"
                  value={payoutDetails.network}
                  onChange={(e) =>
                    updatePayoutDetail(
                      'network',
                      e.target.value
                    )
                  }
                >
                  {availableNetworks.map((network) => (
                    <MenuItem
                      key={network}
                      value={network}
                    >
                      {network}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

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
                disabled={!payoutDetails.network}
                helperText="Make sure your wallet supports the selected cryptocurrency and network."
              />

              <Alert severity="warning">
                Always verify the receiving address and network
                before submitting. Sending cryptocurrency to
                an incompatible network may result in
                permanent loss of funds.
              </Alert>
            </>
          )}

          {/* MOBILE MONEY */}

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
                placeholder="Enter receiving phone number"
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

          {/* OTHER */}

          {selectedMethodType === 'OTHER' && (
            <TextField
              fullWidth
              label="Receiving Details"
              placeholder="Enter your receiving details"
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
              This withdrawal method is not supported.
              Please contact support.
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

          {/* HEADER */}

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

          {/* BALANCE */}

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
            administrator. Your withdrawal request is subject
            to review and the backend's reservation process.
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
                  Transaction Reference: {transactionReference}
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
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>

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

                  {/* WITHDRAWAL METHOD */}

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
                        currently available.
                      </Alert>
                    ) : (
                      <Select
                        labelId="withdrawal-method-label"
                        value={method}
                        label="Withdrawal Method"
                        onChange={(e) => {
                          setMethod(e.target.value);
                          setPayoutDetails(emptyPayoutDetails);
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

                  {/* RECEIVING DETAILS */}

                  {renderPayoutFields()}

                  {/* IDENTITY */}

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

                  {/* AUTHORIZATION */}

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

                  {/* SUBMIT */}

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
