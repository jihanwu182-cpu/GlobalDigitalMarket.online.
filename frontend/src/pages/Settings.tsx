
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
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { useNavigate } from 'react-router-dom';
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
const WHITE = '#FFFFFF';

// ============================================================
// SETTINGS COMPONENT
// ============================================================

const Settings: React.FC = () => {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ============================================================
  // CHANGE PASSWORD
  // ============================================================

  const handleChangePassword = async () => {
    setError('');
    setSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    try {
      setLoading(true);

      await apiClient.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      setSuccess('Password changed successfully.');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to change password. Please try again.'
      );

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
      borderRadius: 2.5,
      backgroundColor: WHITE,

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
  // PASSWORD VISIBILITY BUTTON
  // ============================================================

  const visibilityButtonSx = {
    color: MUTED,

    '&:hover': {
      color: GREEN,
      backgroundColor: PALE_GREEN,
    },
  };

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <Box
      sx={{
        minHeight: '100vh',
        color: TEXT,

        background:
          'linear-gradient(180deg, #FFFFFF 0%, #F4FAF6 55%, #E9F7EF 100%)',

        pb: 8,
      }}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 30,

          background: 'rgba(255,255,255,0.94)',
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Container maxWidth="sm">
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ py: 1.75 }}
          >
            <IconButton
              onClick={() => navigate(-1)}
              sx={{
                color: GREEN,
                background: PALE_GREEN,
                border: `1px solid ${BORDER}`,

                '&:hover': {
                  background: '#D5F0E0',
                },
              }}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>

            <Box>
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: TEXT,
                }}
              >
                Settings
              </Typography>

              <Typography
                sx={{
                  color: GREEN,
                  fontSize: 11,
                  letterSpacing: 1,
                  fontWeight: 800,
                }}
              >
                GLOBAL DIGITAL MARKET
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <Container
        maxWidth="sm"
        sx={{ py: 4 }}
      >
        {/* PAGE TITLE */}

        <Typography
          sx={{
            fontSize: 28,
            fontWeight: 900,
            color: DARK_GREEN,
            mb: 1,
          }}
        >
          Change Password
        </Typography>

        <Typography
          sx={{
            color: MUTED,
            mb: 3,
            fontSize: 14,
          }}
        >
          Update your account password for better security.
        </Typography>

        {/* ERROR */}

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: 3,
            }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {/* SUCCESS */}

        {success && (
          <Alert
            severity="success"
            sx={{
              mb: 2,
              borderRadius: 3,
            }}
            onClose={() => setSuccess('')}
          >
            {success}
          </Alert>
        )}

        {/* ====================================================
            PASSWORD CARD
        ==================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 4,
            backgroundColor: WHITE,
            border: `1px solid ${BORDER}`,
            boxShadow:
              '0 12px 35px rgba(5,107,61,0.08)',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            {/* CARD HEADER */}

            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{ mb: 3 }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: PALE_GREEN,
                  color: GREEN,
                }}
              >
                <LockIcon sx={{ fontSize: 24 }} />
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: TEXT,
                  }}
                >
                  Password Security
                </Typography>

                <Typography
                  sx={{
                    fontSize: 12,
                    color: MUTED,
                  }}
                >
                  Keep your account secure.
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2.5}>
              {/* CURRENT PASSWORD */}

              <TextField
                fullWidth
                required
                label="Current Password"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                autoComplete="current-password"
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: GREEN }} />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        onClick={() =>
                          setShowCurrent((previous) => !previous)
                        }
                        edge="end"
                        aria-label={
                          showCurrent
                            ? 'Hide current password'
                            : 'Show current password'
                        }
                        sx={visibilityButtonSx}
                      >
                        {showCurrent ? (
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

              {/* NEW PASSWORD */}

              <TextField
                fullWidth
                required
                label="New Password"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: GREEN }} />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        onClick={() =>
                          setShowNew((previous) => !previous)
                        }
                        edge="end"
                        aria-label={
                          showNew
                            ? 'Hide new password'
                            : 'Show new password'
                        }
                        sx={visibilityButtonSx}
                      >
                        {showNew ? (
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

              {/* CONFIRM PASSWORD */}

              <TextField
                fullWidth
                required
                label="Confirm New Password"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: GREEN }} />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        onClick={() =>
                          setShowConfirm((previous) => !previous)
                        }
                        edge="end"
                        aria-label={
                          showConfirm
                            ? 'Hide confirmation password'
                            : 'Show confirmation password'
                        }
                        sx={visibilityButtonSx}
                      >
                        {showConfirm ? (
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

              {/* UPDATE BUTTON */}

              <Button
                fullWidth
                variant="contained"
                disabled={loading}
                onClick={handleChangePassword}
                sx={{
                  mt: 1,
                  py: 1.6,
                  textTransform: 'none',
                  fontWeight: 800,
                  fontSize: 15,
                  borderRadius: 3,

                  background:
                    'linear-gradient(90deg, #07864B, #056B3D)',

                  boxShadow:
                    '0 8px 20px rgba(7,134,75,0.18)',

                  '&:hover': {
                    background:
                      'linear-gradient(90deg, #056B3D, #04552F)',
                  },

                  '&:disabled': {
                    background: '#A5D6B9',
                    color: WHITE,
                  },
                }}
              >
                {loading ? (
                  <CircularProgress
                    size={22}
                    sx={{ color: WHITE }}
                  />
                ) : (
                  'Update Password'
                )}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Settings;
