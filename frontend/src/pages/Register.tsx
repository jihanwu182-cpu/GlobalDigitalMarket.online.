import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  MenuItem,
  Divider,
} from '@mui/material';
import apiClient from '../services/apiClient';
/* ============================================================
   BRAND COLORS
============================================================ */
const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#E1EAE4';
/* ============================================================
   COUNTRIES
============================================================ */
const countries = [
  'Nigeria',
  'South Africa',
  'Ghana',
  'Kenya',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'United Arab Emirates',
  'Saudi Arabia',
  'India',
  'China',
  'Japan',
  'Switzerland',
  'Other',
];
/* ============================================================
   CURRENCIES
============================================================ */
const currencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'INR', name: 'Indian Rupee' },
];
/* ============================================================
   FIELD STYLING
============================================================ */
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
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
  '& .MuiInputLabel-root': {
    color: MUTED,
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: DARK_GREEN,
  },
  '& .MuiFormHelperText-root': {
    color: MUTED,
  },
};
/* ============================================================
   REGISTER
============================================================ */
const Register: React.FC = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [preferredCurrency, setPreferredCurrency] =
    useState('USD');
  const [referrerCode, setReferrerCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  /* ==========================================================
     REGISTRATION HANDLER
  ========================================================== */
  const handleRegister = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (!firstName.trim()) {
      setErrorMessage('Please enter your first name.');
      return;
    }
    if (!lastName.trim()) {
      setErrorMessage('Please enter your last name.');
      return;
    }
    if (!username.trim()) {
      setErrorMessage('Please enter a username.');
      return;
    }
    if (username.trim().length < 3) {
      setErrorMessage(
        'Username must contain at least 3 characters.'
      );
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage(
        'Please enter a valid email address.'
      );
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Phone number is required.');
      return;
    }
    if (!country) {
      setErrorMessage('Please select your country.');
      return;
    }
    if (!preferredCurrency) {
      setErrorMessage(
        'Please select your preferred currency.'
      );
      return;
    }
    if (!password) {
      setErrorMessage('Please enter a password.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage(
        'Password must be at least 8 characters.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    /* ========================================================
       SEND REGISTRATION REQUEST
    ======================================================== */
    try {
      setLoading(true);
      const response = await apiClient.post(
        '/auth/register',
        {
          email: email.trim().toLowerCase(),
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          phone: phone.trim(),
          country: country.trim(),
          preferredCurrency,
          referrerCode:
            referrerCode.trim() || undefined,
        }
      );
      const data = response.data || {};
      console.log('Registration successful:', data);
      /* ======================================================
         SAVE AUTHENTICATION
      ====================================================== */
      if (data?.accessToken) {
        localStorage.setItem(
          'authToken',
          data.accessToken
        );
        localStorage.setItem(
          'token',
          data.accessToken
        );
        localStorage.setItem(
          'accessToken',
          data.accessToken
        );
      }
      if (data?.refreshToken) {
        localStorage.setItem(
          'refreshToken',
          data.refreshToken
        );
      }
      /* ======================================================
         SAVE USER
      ====================================================== */
      if (data?.user) {
        localStorage.setItem(
          'user',
          JSON.stringify(data.user)
        );
        localStorage.setItem(
          'currentUser',
          JSON.stringify(data.user)
        );
      } else {
        const localUser = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          name: `${firstName.trim()} ${lastName.trim()}`.trim(),
          username: username.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          country: country.trim(),
          preferredCurrency,
        };
        localStorage.setItem(
          'user',
          JSON.stringify(localUser)
        );
        localStorage.setItem(
          'currentUser',
          JSON.stringify(localUser)
        );
      }
      /* ======================================================
         SAVE ACCOUNT
      ====================================================== */
      if (data?.account) {
        localStorage.setItem(
          'account',
          JSON.stringify(data.account)
        );
      }
      /* ======================================================
         SUCCESS
      ====================================================== */
      setSuccessMessage(
        data?.message ||
          'Your account has been created successfully.'
      );
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error: any) {
      console.error('REGISTER ERROR:', error);
      let message =
        'Registration failed. Please try again.';
      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.response?.data?.error) {
        message = error.response.data.error;
      } else if (error?.message) {
        message = error.message;
      }
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };
  /* ==========================================================
     USER INTERFACE
  ========================================================== */
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(145deg, #F5FAF6 0%, #E9F7EF 55%, #FFFFFF 100%)',
        p: { xs: 1.5, sm: 3 },
      }}
    >
      <Card
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 560,
          borderRadius: 4,
          background: '#FFFFFF',
          border: `1px solid ${BORDER}`,
          boxShadow: '0 18px 55px rgba(7, 134, 75, 0.10)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            height: 7,
            background:
              `linear-gradient(90deg, ${DARK_GREEN}, ${GREEN})`,
          }}
        />
        <CardContent
          sx={{
            p: {
              xs: 2.5,
              sm: 4.5,
            },
          }}
        >
          {/* HEADER */}
          <Box sx={{ textAlign: 'center', mb: 3.5 }}>
            <Box
              sx={{
                width: 58,
                height: 58,
                borderRadius: 3,
                background: PALE_GREEN,
                color: GREEN,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2,
                fontSize: 25,
                fontWeight: 900,
              }}
            >
              GDM
            </Box>
            <Typography
              component="h1"
              sx={{
                color: TEXT,
                fontSize: { xs: 25, sm: 30 },
                fontWeight: 900,
                letterSpacing: -0.7,
              }}
            >
              Create Your Account
            </Typography>
            <Typography
              sx={{
                color: MUTED,
                fontSize: 13,
                mt: 1,
              }}
            >
              Join Global Digital Market
            </Typography>
          </Box>
          {/* ALERTS */}
          {errorMessage && (
            <Alert
              severity="error"
              onClose={() => setErrorMessage('')}
              sx={{
                mb: 2,
                borderRadius: 2,
              }}
            >
              {errorMessage}
            </Alert>
          )}
          {successMessage && (
            <Alert
              severity="success"
              onClose={() => setSuccessMessage('')}
              sx={{
                mb: 2,
                borderRadius: 2,
              }}
            >
              {successMessage}
            </Alert>
          )}
          {/* REGISTRATION FORM */}
          <Box
            component="form"
            onSubmit={handleRegister}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {/* PERSONAL INFORMATION */}
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 900,
                color: DARK_GREEN,
                letterSpacing: 0.8,
                mt: 1,
              }}
            >
              PERSONAL INFORMATION
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
                },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                required
                label="First Name"
                value={firstName}
                onChange={(e) =>
                  setFirstName(e.target.value)
                }
                disabled={loading}
                sx={fieldSx}
              />
              <TextField
                fullWidth
                required
                label="Last Name"
                value={lastName}
                onChange={(e) =>
                  setLastName(e.target.value)
                }
                disabled={loading}
                sx={fieldSx}
              />
            </Box>
            <TextField
              fullWidth
              required
              label="Username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              disabled={loading}
              helperText="Minimum 3 characters"
              sx={fieldSx}
            />
            <TextField
              fullWidth
              required
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              disabled={loading}
              sx={fieldSx}
            />
            <TextField
              fullWidth
              required
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              disabled={loading}
              placeholder="+234 800 000 0000"
              helperText="Required for account security"
              sx={fieldSx}
            />
            <Divider sx={{ borderColor: BORDER, my: 1 }} />
            {/* ACCOUNT PREFERENCES */}
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 900,
                color: DARK_GREEN,
                letterSpacing: 0.8,
              }}
            >
              ACCOUNT PREFERENCES
            </Typography>
            <TextField
              select
              fullWidth
              required
              label="Country"
              value={country}
              onChange={(e) =>
                setCountry(e.target.value)
              }
              disabled={loading}
              sx={fieldSx}
            >
              {countries.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              required
              label="Preferred Currency"
              value={preferredCurrency}
              onChange={(e) =>
                setPreferredCurrency(e.target.value)
              }
              disabled={loading}
              helperText="Your account will use this currency"
              sx={fieldSx}
            >
              {currencies.map((currency) => (
                <MenuItem
                  key={currency.code}
                  value={currency.code}
                >
                  {currency.code} — {currency.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Referrer Code (Optional)"
              value={referrerCode}
              onChange={(e) =>
                setReferrerCode(e.target.value)
              }
              disabled={loading}
              helperText="Leave blank if you were not referred by someone."
              sx={fieldSx}
            />
            <Divider sx={{ borderColor: BORDER, my: 1 }} />
            {/* SECURITY */}
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 900,
                color: DARK_GREEN,
                letterSpacing: 0.8,
              }}
            >
              SECURITY
            </Typography>
            <TextField
              fullWidth
              required
              label="Password"
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              disabled={loading}
              helperText="Minimum 8 characters"
              sx={fieldSx}
            />
            <TextField
              fullWidth
              required
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              disabled={loading}
              sx={fieldSx}
            />
            {/* CREATE ACCOUNT */}
            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.6,
                mt: 1,
                borderRadius: 2,
                fontWeight: 900,
                fontSize: 15,
                textTransform: 'none',
                background:
                  `linear-gradient(90deg, ${GREEN}, ${DARK_GREEN})`,
                boxShadow: '0 7px 18px rgba(7, 134, 75, 0.18)',
                '&:hover': {
                  background: DARK_GREEN,
                  boxShadow: '0 9px 22px rgba(7, 134, 75, 0.25)',
                },
              }}
            >
              {loading ? (
                <>
                  <CircularProgress
                    size={22}
                    sx={{
                      mr: 1,
                      color: '#FFFFFF',
                    }}
                  />
                  Creating Account...
                </>
              ) : (
                'CREATE ACCOUNT'
              )}
            </Button>
            {/* LOGIN */}
            <Button
              type="button"
              disabled={loading}
              onClick={() => navigate('/login')}
              sx={{
                color: DARK_GREEN,
                textTransform: 'none',
                fontWeight: 800,
                '&:hover': {
                  background: PALE_GREEN,
                },
              }}
            >
              Already have an account? Login
            </Button>
            {/* HOME */}
            <Button
              type="button"
              disabled={loading}
              onClick={() => navigate('/')}
              sx={{
                color: MUTED,
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Back to Home
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
export default Register;
