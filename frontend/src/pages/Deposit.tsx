
import React, { useEffect, useRef, useState } from 'react';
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
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  CloudUpload as CloudUploadIcon,
  ArrowBack as ArrowBackIcon,
  AccountBalanceWallet as WalletIcon,
  ContentCopy as CopyIcon,
  CheckCircleOutline as CheckIcon,
} from '@mui/icons-material';

import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';

const GREEN = '#00843D';
const DARK_GREEN = '#006B32';
const BACKGROUND = '#F7F9F7';
const BORDER = '#E8ECE8';
const TEXT = '#172018';
const MUTED = '#69736B';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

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

const Deposit: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [proof, setProof] = useState<File | null>(null);

  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>([]);

  const [methodsLoading, setMethodsLoading] = useState(true);
  const [methodsError, setMethodsError] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [transactionReference, setTransactionReference] =
    useState('');

  const selectedMethod = paymentMethods.find(
    (item) => String(item.id) === String(method)
  );

  const numericAmount = Number(amount);

  const isAmountValid =
    Number.isFinite(numericAmount) &&
    numericAmount >= 10 &&
    numericAmount <= 1000000;

  // ==========================================================
  // LOAD ADMIN PAYMENT METHODS
  // ==========================================================

  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        setMethodsLoading(true);
        setMethodsError('');

        const response = await apiClient.get(
          '/wallet/payment-methods'
        );

        const methods = response.data?.paymentMethods;

        if (!Array.isArray(methods)) {
          throw new Error(
            'The server returned an invalid payment methods response.'
          );
        }

        setPaymentMethods(methods);

        setMethod(
          methods.length > 0
            ? String(methods[0].id)
            : ''
        );
      } catch (error: any) {
        console.error('LOAD PAYMENT METHODS ERROR:', error);

        setMethodsError(
          error?.response?.data?.message ||
            error?.message ||
            'Unable to load deposit payment methods. Please try again.'
        );
      } finally {
        setMethodsLoading(false);
      }
    };

    loadPaymentMethods();
  }, []);

  // ==========================================================
  // COPY PAYMENT DETAILS
  // ==========================================================

  const copyDetails = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);

      setSuccessMessage(
        'Payment details copied successfully.'
      );

      setErrorMessage('');
    } catch {
      setErrorMessage(
        'Unable to copy automatically. Please select and copy the details.'
      );
    }
  };

  // ==========================================================
  // SELECT PAYMENT PROOF
  // ==========================================================

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    setErrorMessage('');
    setSuccessMessage('');

    if (!selectedFile) return;

    if (!ALLOWED_FILE_TYPES.includes(selectedFile.type)) {
      setProof(null);
      event.target.value = '';

      setErrorMessage(
        'Only JPG, PNG, WebP images and PDF files are allowed.'
      );

      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setProof(null);
      event.target.value = '';

      setErrorMessage(
        'File size must not exceed 10 MB.'
      );

      return;
    }

    setProof(selectedFile);
  };

  // ==========================================================
  // SUBMIT DEPOSIT
  // ==========================================================

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage('');
    setSuccessMessage('');
    setTransactionReference('');

    if (!isAmountValid) {
      setErrorMessage(
        'Enter a deposit amount between 10 and 1,000,000.'
      );
      return;
    }

    if (!selectedMethod) {
      setErrorMessage(
        'Please select an available deposit method.'
      );
      return;
    }

    if (!proof) {
      setErrorMessage(
        'Please upload your payment proof.'
      );
      return;
    }

    try {
      setLoading(true);

      // STEP 1: UPLOAD PAYMENT PROOF

      const formData = new FormData();
      formData.append('proof', proof);

      const uploadResponse = await apiClient.post(
        '/wallet/upload-proof',
        formData
      );

      const proofOfPaymentUrl =
        uploadResponse.data?.proofOfPaymentUrl;

      if (
        typeof proofOfPaymentUrl !== 'string' ||
        !proofOfPaymentUrl.trim()
      ) {
        throw new Error(
          'Payment proof upload did not return a valid file URL.'
        );
      }

      // STEP 2: SUBMIT DEPOSIT REQUEST

      const depositResponse = await apiClient.post(
        '/wallet/deposit',
        {
          amount: numericAmount,
          method: selectedMethod.name,
          proofOfPaymentUrl,
        }
      );

      const transaction =
        depositResponse.data?.transaction;

      setTransactionReference(
        transaction?.transactionReference || ''
      );

      setSuccessMessage(
        depositResponse.data?.message ||
          'Deposit request submitted successfully.'
      );

      setAmount('');
      setProof(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('DEPOSIT SUBMISSION ERROR:', error);

      setErrorMessage(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          'Unable to submit your deposit request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // PAYMENT DETAIL ROW
  // ==========================================================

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
          py: 1.5,
          borderBottom: `1px solid ${BORDER}`,
          '&:last-of-type': {
            borderBottom: 'none',
          },
        }}
      >
        <Box flex={1} minWidth={0}>
          <Typography
            fontSize={11}
            color={MUTED}
            fontWeight={700}
            letterSpacing={0.3}
          >
            {label}
          </Typography>

          <Typography
            fontSize={14}
            fontWeight={700}
            color={TEXT}
            sx={{ wordBreak: 'break-word', mt: 0.3 }}
          >
            {value}
          </Typography>
        </Box>

        <Button
          size="small"
          onClick={() => copyDetails(value)}
          startIcon={<CopyIcon />}
          sx={{
            minWidth: 'auto',
            color: GREEN,
            textTransform: 'none',
            fontWeight: 700,
            flexShrink: 0,
            '&:hover': {
              background: '#F1F7F2',
            },
          }}
        >
          Copy
        </Button>
      </Box>
    );
  };

  // ==========================================================
  // PAYMENT METHOD DISPLAY
  // ==========================================================

  const PaymentMethodOption = ({
    item,
  }: {
    item: PaymentMethod;
  }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        width: '100%',
        minWidth: 0,
      }}
    >
      {item.logoUrl ? (
        <Box
          component="img"
          src={item.logoUrl}
          alt={`${item.name} logo`}
          sx={{
            width: 44,
            height: 44,
            objectFit: 'contain',
            borderRadius: 1.5,
            background: '#FFFFFF',
            border: `1px solid ${BORDER}`,
            p: 0.5,
            flexShrink: 0,
          }}
        />
      ) : (
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 1.5,
            background: '#F1F6F2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <WalletIcon sx={{ color: GREEN }} />
        </Box>
      )}

      <Box minWidth={0}>
        <Typography
          fontWeight={800}
          fontSize={14}
          color={TEXT}
        >
          {item.name}
        </Typography>

        {(item.cryptoSymbol || item.network) && (
          <Typography
            fontSize={11}
            color={MUTED}
            sx={{ wordBreak: 'break-word' }}
          >
            {[item.cryptoSymbol, item.network]
              .filter(Boolean)
              .join(' • ')}
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: BACKGROUND,
        color: TEXT,
        pb: 6,
      }}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <Box
        sx={{
          background: '#FFFFFF',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Container maxWidth="md" sx={{ py: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              <Typography
                fontSize={21}
                fontWeight={800}
                color={TEXT}
                letterSpacing={-0.5}
              >
                Global Digital Market
              </Typography>

              <Typography
                fontSize={10}
                color={MUTED}
                fontWeight={800}
                letterSpacing={1.3}
              >
                CUSTOMER DEPOSIT
              </Typography>
            </Box>

            <Button
              onClick={() => navigate('/wallet')}
              startIcon={<ArrowBackIcon />}
              sx={{
                color: DARK_GREEN,
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: 2,
                '&:hover': {
                  background: '#F1F6F2',
                },
              }}
            >
              Wallet
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container
        maxWidth="md"
        sx={{ py: { xs: 3, md: 5 } }}
      >
        {/* ====================================================
            PAGE TITLE
        ==================================================== */}

        <Box mb={3.5}>
          <Typography
            fontSize={{ xs: 29, md: 36 }}
            fontWeight={800}
            letterSpacing={-1}
            color={TEXT}
          >
            Deposit Funds
          </Typography>

          <Typography
            color={MUTED}
            fontSize={14}
            mt={0.8}
            lineHeight={1.7}
          >
            Add funds to your wallet using one of our available
            payment methods.
          </Typography>
        </Box>

        {/* ====================================================
            ERROR MESSAGE
        ==================================================== */}

        {errorMessage && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
            }}
            onClose={() => setErrorMessage('')}
          >
            {errorMessage}
          </Alert>
        )}

        {/* ====================================================
            SUCCESS MESSAGE
        ==================================================== */}

        {successMessage && (
          <Alert
            severity="success"
            icon={<CheckIcon />}
            sx={{
              mb: 3,
              borderRadius: 2,
              background: '#FFFFFF',
              border: '1px solid #DCE9DE',
            }}
          >
            <Typography fontWeight={700}>
              {successMessage}
            </Typography>

            {transactionReference && (
              <>
                <Typography
                  fontSize={12}
                  mt={0.8}
                  sx={{ wordBreak: 'break-word' }}
                >
                  Transaction reference:{' '}
                  {transactionReference}
                </Typography>

                <Typography
                  fontSize={12}
                  mt={0.8}
                  color={MUTED}
                >
                  Your payment proof will be reviewed before
                  your wallet is credited.
                </Typography>

                <Button
                  onClick={() => navigate('/wallet')}
                  size="small"
                  sx={{
                    mt: 1,
                    color: DARK_GREEN,
                    fontWeight: 800,
                    textTransform: 'none',
                  }}
                >
                  Return to Wallet
                </Button>
              </>
            )}
          </Alert>
        )}

        {/* ====================================================
            MAIN DEPOSIT CARD
        ==================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: `1px solid ${BORDER}`,
            background: '#FFFFFF',
            boxShadow:
              '0 12px 40px rgba(23, 32, 24, 0.045)',
            overflow: 'hidden',
          }}
        >
          <CardContent
            sx={{
              p: { xs: 2.5, sm: 3, md: 4 },
              '&:last-child': {
                pb: { xs: 2.5, sm: 3, md: 4 },
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              mb={3}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  background: '#F1F6F2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <WalletIcon
                  sx={{ color: GREEN, fontSize: 25 }}
                />
              </Box>

              <Box>
                <Typography
                  fontSize={19}
                  fontWeight={800}
                  color={TEXT}
                >
                  Deposit Details
                </Typography>

                <Typography
                  fontSize={12}
                  color={MUTED}
                >
                  Complete the information below.
                </Typography>
              </Box>
            </Stack>

            <Box
              component="form"
              onSubmit={handleSubmit}
            >
              <Stack spacing={3}>
                {/* AMOUNT */}

                <TextField
                  fullWidth
                  label="Deposit Amount"
                  type="number"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setSuccessMessage('');
                  }}
                  placeholder="Enter amount"
                  required
                  inputProps={{
                    min: 10,
                    max: 1000000,
                    step: '0.01',
                  }}
                  helperText="Minimum: 10.00 | Maximum: 1,000,000"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&.Mui-focused fieldset': {
                        borderColor: GREEN,
                      },
                    },
                    '& label.Mui-focused': {
                      color: GREEN,
                    },
                  }}
                />

                {/* PAYMENT METHODS */}

                <FormControl>
                  <FormLabel
                    sx={{
                      color: TEXT,
                      fontWeight: 800,
                      fontSize: 14,
                      mb: 1.2,
                      '&.Mui-focused': {
                        color: TEXT,
                      },
                    }}
                  >
                    Select Deposit Method
                  </FormLabel>

                  {methodsLoading ? (
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      py={2}
                    >
                      <CircularProgress
                        size={21}
                        sx={{ color: GREEN }}
                      />

                      <Typography
                        fontSize={13}
                        color={MUTED}
                      >
                        Loading available payment methods...
                      </Typography>
                    </Stack>
                  ) : methodsError ? (
                    <Alert severity="error">
                      {methodsError}
                    </Alert>
                  ) : paymentMethods.length === 0 ? (
                    <Alert severity="warning">
                      No active deposit methods are currently
                      available. Please contact support or
                      try again later.
                    </Alert>
                  ) : (
                    <RadioGroup
                      value={method}
                      onChange={(event) => {
                        setMethod(event.target.value);
                        setSuccessMessage('');
                        setErrorMessage('');
                      }}
                    >
                      {paymentMethods.map((item) => (
                        <FormControlLabel
                          key={item.id}
                          value={String(item.id)}
                          control={
                            <Radio
                              sx={{
                                color: '#AAB5AC',
                                '&.Mui-checked': {
                                  color: GREEN,
                                },
                              }}
                            />
                          }
                          label={
                            <PaymentMethodOption
                              item={item}
                            />
                          }
                          sx={{
                            mx: 0,
                            mb: 1,
                            p: 1.4,
                            border: `1px solid ${
                              String(method) ===
                              String(item.id)
                                ? GREEN
                                : BORDER
                            }`,
                            borderRadius: 2,
                            background:
                              String(method) ===
                              String(item.id)
                                ? '#F8FBF8'
                                : '#FFFFFF',
                            width: '100%',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              borderColor: GREEN,
                            },
                          }}
                        />
                      ))}
                    </RadioGroup>
                  )}
                </FormControl>

                {/* SELECTED PAYMENT DETAILS */}

                {selectedMethod && (
                  <Box
                    sx={{
                      p: { xs: 2, sm: 3 },
                      borderRadius: 3,
                      border: `1px solid ${BORDER}`,
                      background: '#FFFFFF',
                      boxShadow:
                        '0 4px 18px rgba(23, 32, 24, 0.035)',
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      mb={2.5}
                    >
                      {selectedMethod.logoUrl && (
                        <Box
                          component="img"
                          src={selectedMethod.logoUrl}
                          alt={`${selectedMethod.name} logo`}
                          sx={{
                            width: 46,
                            height: 46,
                            objectFit: 'contain',
                            background: '#FFFFFF',
                            border: `1px solid ${BORDER}`,
                            borderRadius: 2,
                            p: 0.5,
                          }}
                        />
                      )}

                      <Box>
                        <Typography
                          fontWeight={800}
                          fontSize={16}
                          color={TEXT}
                        >
                          {selectedMethod.name}
                        </Typography>

                        <Typography
                          fontSize={12}
                          color={MUTED}
                        >
                          Payment information
                        </Typography>
                      </Box>
                    </Stack>

                    <Typography
                      fontWeight={800}
                      fontSize={14}
                      color={TEXT}
                      mb={1}
                    >
                      Payment Instructions
                    </Typography>

                    <Stack spacing={0}>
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
                        label="Cryptocurrency"
                        value={selectedMethod.cryptoSymbol}
                      />

                      <DetailRow
                        label="Network"
                        value={selectedMethod.network}
                      />

                      <DetailRow
                        label="Wallet Address"
                        value={selectedMethod.walletAddress}
                      />

                      <DetailRow
                        label="Additional Details"
                        value={selectedMethod.details}
                      />
                    </Stack>

                    {/* QR CODE */}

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
                          fontSize={14}
                          color={TEXT}
                          mb={1.5}
                        >
                          Scan Payment QR Code
                        </Typography>

                        <Box
                          component="img"
                          src={selectedMethod.qrCodeUrl}
                          alt={`${selectedMethod.name} payment QR code`}
                          sx={{
                            width: '100%',
                            maxWidth: 240,
                            height: 'auto',
                            maxHeight: 260,
                            objectFit: 'contain',
                            display: 'block',
                            mx: 'auto',
                            borderRadius: 1,
                          }}
                        />

                        <Button
                          size="small"
                          onClick={() =>
                            copyDetails(
                              selectedMethod.qrCodeUrl!
                            )
                          }
                          startIcon={<CopyIcon />}
                          sx={{
                            mt: 1,
                            color: GREEN,
                            textTransform: 'none',
                            fontWeight: 700,
                            '&:hover': {
                              background: '#F1F7F2',
                            },
                          }}
                        >
                          Copy QR Image Link
                        </Button>
                      </Box>
                    )}

                    {/* ADMIN INSTRUCTIONS */}

                    {selectedMethod.instructions && (
                      <Box
                        sx={{
                          mt: 2,
                          p: 2,
                          background: '#F7F9F7',
                          border: `1px solid ${BORDER}`,
                          borderRadius: 2,
                        }}
                      >
                        <Typography
                          fontWeight={800}
                          fontSize={12}
                          color={DARK_GREEN}
                          mb={0.8}
                          letterSpacing={0.4}
                        >
                          PAYMENT INSTRUCTIONS
                        </Typography>

                        <Typography
                          fontSize={13}
                          color={TEXT}
                          sx={{
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.8,
                          }}
                        >
                          {selectedMethod.instructions}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}

                {/* PAYMENT PROOF */}

                <Box>
                  <Typography
                    fontWeight={800}
                    fontSize={14}
                    color={TEXT}
                    mb={0.8}
                  >
                    Payment Proof
                  </Typography>

                  <Typography
                    color={MUTED}
                    fontSize={13}
                    mb={2}
                    lineHeight={1.7}
                  >
                    Upload a screenshot, image or PDF showing
                    your payment confirmation.
                  </Typography>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                    hidden
                    onChange={handleFileChange}
                  />

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    disabled={loading}
                    sx={{
                      minHeight: 62,
                      borderStyle: 'dashed',
                      borderWidth: 1.5,
                      borderColor: '#B8C7BA',
                      borderRadius: 2,
                      color: DARK_GREEN,
                      background: '#FFFFFF',
                      fontWeight: 800,
                      textTransform: 'none',
                      '&:hover': {
                        borderWidth: 1.5,
                        borderColor: GREEN,
                        background: '#F8FBF8',
                      },
                    }}
                  >
                    {proof
                      ? 'Change Payment Proof'
                      : 'Choose Payment Proof'}
                  </Button>

                  {proof && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        background: '#F8FBF8',
                        border: `1px solid ${BORDER}`,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <CheckIcon
                          sx={{ color: GREEN }}
                        />

                        <Box minWidth={0}>
                          <Typography
                            fontWeight={700}
                            fontSize={13}
                            color={TEXT}
                            sx={{ wordBreak: 'break-word' }}
                          >
                            {proof.name}
                          </Typography>

                          <Typography
                            color={MUTED}
                            fontSize={11}
                            mt={0.5}
                          >
                            {(proof.size / (1024 * 1024)).toFixed(2)} MB
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  )}

                  <Typography
                    color={MUTED}
                    fontSize={11}
                    mt={1.2}
                  >
                    Accepted: JPG, PNG, WebP and PDF.
                    Maximum size: 10 MB.
                  </Typography>
                </Box>

                {/* SUBMISSION NOTICE */}

                <Alert
                  severity="info"
                  sx={{
                    borderRadius: 2,
                    background: '#F7F9FC',
                    border: '1px solid #E5EAF0',
                    color: '#394A5B',
                    '& .MuiAlert-icon': {
                      color: '#54738E',
                    },
                  }}
                >
                  Your deposit will remain pending until an
                  administrator reviews and approves your
                  payment proof.
                </Alert>

                {/* SUBMIT */}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={
                    loading ||
                    methodsLoading ||
                    !!methodsError ||
                    paymentMethods.length === 0 ||
                    !selectedMethod ||
                    !!transactionReference
                  }
                  sx={{
                    py: 1.7,
                    borderRadius: 2,
                    background: GREEN,
                    fontWeight: 800,
                    fontSize: 15,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                      background: DARK_GREEN,
                      boxShadow:
                        '0 5px 14px rgba(0, 107, 50, 0.16)',
                    },
                    '&.Mui-disabled': {
                      background: '#A8B9AC',
                      color: '#FFFFFF',
                    },
                  }}
                >
                  {loading ? (
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                    >
                      <CircularProgress
                        size={20}
                        sx={{ color: '#FFFFFF' }}
                      />

                      <span>Submitting Deposit...</span>
                    </Stack>
                  ) : (
                    'Submit Deposit Request'
                  )}
                </Button>

                <Button
                  onClick={() => navigate('/wallet')}
                  disabled={loading}
                  sx={{
                    color: MUTED,
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': {
                      background: '#F7F9F7',
                      color: DARK_GREEN,
                    },
                  }}
                >
                  Cancel and Return to Wallet
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* FOOTER NOTE */}

        <Typography
          textAlign="center"
          fontSize={11}
          color={MUTED}
          mt={3}
        >
          Global Digital Market · Secure Wallet Deposits
        </Typography>
      </Container>
    </Box>
  );
};

export default Deposit;
