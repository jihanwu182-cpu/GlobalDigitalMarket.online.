
import React, { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import {
  Link as RouterLink,
  useNavigate,
} from 'react-router-dom';

import apiClient from '../services/apiClient';

// ============================================================
// GDM GREEN AND WHITE THEME
// ============================================================

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#DCE9E0';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // ============================================================
  // LOGIN
  // ============================================================

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage('');
    setSuccessMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    try {
      setLoading(true);

      const response = await apiClient.post(
        '/auth/login',
        {
          email: normalizedEmail,
          password,
        }
      );

      const data = response.data;

      // ----------------------------------------------------------
      // SAVE TOKENS
      // ----------------------------------------------------------

      if (data?.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('authToken', data.accessToken);
        localStorage.setItem('token', data.accessToken);
      }

      if (data?.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      // ----------------------------------------------------------
      // SAVE USER
      // ----------------------------------------------------------

      if (data?.user) {
        localStorage.setItem(
          'user',
          JSON.stringify(data.user)
        );
      }

      // ----------------------------------------------------------
      // SAVE ACCOUNT
      // ----------------------------------------------------------

      if (data?.account) {
        localStorage.setItem(
          'account',
          JSON.stringify(data.account)
        );
      }

      setSuccessMessage(
        data?.message || 'Login successful.'
      );

      // ----------------------------------------------------------
      // GO TO DASHBOARD
      // ----------------------------------------------------------

      setTimeout(() => {
        navigate('/dashboard', {
          replace: true,
        });
      }, 500);

    } catch (err: any) {
      console.error('Login diagnostic:', {
        message: err?.message,
        code: err?.code,
        status: err?.response?.status,
        response: err?.response?.data,
        requestUrl:
          err?.config?.baseURL + err?.config?.url,
      });

      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message;

      if (status) {
        setErrorMessage(
          serverMessage ||
          `Login request failed. HTTP ${status}.`
        );
      } else {
        setErrorMessage(
          `Unable to reach the login server. ${
            err?.code || err?.message || 'Network error'
          }`
        );
      }

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // INPUT STYLES
  // ============================================================

  const inputSx = {
    '& .MuiInputLabel-root': {
      color: MUTED,
    },

    '& .MuiInputLabel-root.Mui-focused': {
      color: GREEN,
    },

    '& .MuiOutlinedInput-root': {
      color: TEXT,
      backgroundColor: '#FFFFFF',
      borderRadius: 2,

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
  };

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 5,
        px: 1.5,

        background:
          'linear-gradient(180deg, #FFFFFF 0%, #F1FAF4 55%, #E9F7EF 100%)',
      }}
    >
      <Container
        maxWidth="xs"
        sx={{
          width: '100%',
        }}
      >
        {/* ======================================================
            LOGIN CARD
        ====================================================== */}

        <Card
          elevation={0}
          sx={{
            width: '100%',
            borderRadius: 4,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${BORDER}`,
            boxShadow: '0 20px 60px rgba(5, 107, 61, 0.10)',
          }}
        >
          <CardContent
            sx={{
              p: {
                xs: 3,
                sm: 4,
              },
            }}
          >
            {/* ==================================================
                TITLE
            ================================================== */}

            <Box
              sx={{
                textAlign: 'center',
                mb: 3,
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  mx: 'auto',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  background:
                    'linear-gradient(135deg, #07864B, #056B3D)',
                  boxShadow:
                    '0 10px 30px rgba(7, 134, 75, 0.20)',
                }}
              >
                <LockOutlinedIcon
                  sx={{
                    color: '#FFFFFF',
                    fontSize: 30,
                  }}
                />
              </Box>

              <Typography
                sx={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: TEXT,
                }}
              >
                Login
              </Typography>

              <Typography
                sx={{
                  mt: 0.75,
                  color: GREEN,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: 1,
                }}
              >
                GLOBAL DIGITAL MARKET
              </Typography>

              <Typography
                sx={{
                  mt: 1,
                  color: MUTED,
                  fontSize: 13,
                }}
              >
                Welcome back. Sign in to continue.
              </Typography>
            </Box>

            {/* ==================================================
                ERROR
            ================================================== */}

            {errorMessage && (
              <Alert
                severity="error"
                sx={{
                  mb: 2,
                  borderRadius: 2,
                }}
                onClose={() => setErrorMessage('')}
              >
                {errorMessage}
              </Alert>
            )}

            {/* ==================================================
                SUCCESS
            ================================================== */}

            {successMessage && (
              <Alert
                severity="success"
                sx={{
                  mb: 2,
                  borderRadius: 2,
                }}
                onClose={() => setSuccessMessage('')}
              >
                {successMessage}
              </Alert>
            )}

            {/* ==================================================
                LOGIN FORM
            ================================================== */}

            <Box
              component="form"
              onSubmit={handleLogin}
            >
              <Stack spacing={2.5}>

                {/* EMAIL */}

                <TextField
                  fullWidth
                  required
                  label="Email"
                  type="email"
                  value={email}
                  autoComplete="email"
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon
                          sx={{
                            color: GREEN,
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                  sx={inputSx}
                />

                {/* PASSWORD */}

                <TextField
                  fullWidth
                  required
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  autoComplete="current-password"
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon
                          sx={{
                            color: GREEN,
                          }}
                        />
                      </InputAdornment>
                    ),

                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          type="button"
                          onClick={() =>
                            setShowPassword((previous) => !previous)
                          }
                          edge="end"
                          aria-label={
                            showPassword
                              ? 'Hide password'
                              : 'Show password'
                          }
                        >
                          {showPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={inputSx}
                />

                {/* FORGOT PASSWORD */}

                <Box
                  sx={{
                    textAlign: 'right',
                    mt: -1,
                  }}
                >
                  <Link
                    component={RouterLink}
                    to="/forgot-password"
                    underline="none"
                    sx={{
                      color: GREEN,
                      fontSize: 14,
                      fontWeight: 700,

                      '&:hover': {
                        color: DARK_GREEN,
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Forgot Password?
                  </Link>
                </Box>

                {/* LOGIN BUTTON */}

                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    py: 1.6,
                    borderRadius: 2.5,
                    textTransform: 'uppercase',
                    fontSize: 16,
                    fontWeight: 800,

                    background:
                      'linear-gradient(90deg, #07864B, #056B3D)',

                    boxShadow:
                      '0 10px 25px rgba(7, 134, 75, 0.20)',

                    '&:hover': {
                      background:
                        'linear-gradient(90deg, #056B3D, #04552F)',
                    },

                    '&:disabled': {
                      background: '#A5D6B9',
                      color: '#FFFFFF',
                    },
                  }}
                >
                  {loading ? (
                    <CircularProgress
                      size={24}
                      sx={{
                        color: '#FFFFFF',
                      }}
                    />
                  ) : (
                    'Login'
                  )}
                </Button>

                {/* REGISTER */}

                <Typography
                  sx={{
                    textAlign: 'center',
                    color: MUTED,
                    fontSize: 14,
                    pt: 1,
                  }}
                >
                  Don't have an account?{' '}

                  <Link
                    component={RouterLink}
                    to="/register"
                    underline="none"
                    sx={{
                      color: GREEN,
                      fontWeight: 800,

                      '&:hover': {
                        color: DARK_GREEN,
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Register
                  </Link>
                </Typography>

                {/* HOME */}

                <Typography
                  sx={{
                    textAlign: 'center',
                    pt: 1,
                  }}
                >
                  <Link
                    component={RouterLink}
                    to="/"
                    underline="none"
                    sx={{
                      color: MUTED,
                      fontSize: 14,
                      fontWeight: 700,

                      '&:hover': {
                        color: GREEN,
                      },
                    }}
                  >
                    Back to Home
                  </Link>
                </Typography>

              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Login;

