
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SecurityIcon from '@mui/icons-material/Security';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

import { useNavigate } from 'react-router-dom';
import logo from '../GlobalDigitalMarket-logo-clean.png';
import apiClient from '../services/apiClient';

/* ============================================================
   TYPES
============================================================ */

interface UserProfile {
  name: string;
  email: string;
  username: string;
  accountId: string;
}

interface PerformanceData {
  profits: number;
  totalGain: number;
  deposit: number;
  availableBalance: number;
  bonus: number;
  referrerBonus: number;
}

interface AccountData {
  id?: number | string;
  balance?: number;
  deposit?: number;
  profits?: number;
  availableBalance?: number;
  bonus?: number;
  referrerBonus?: number;
  currency?: string;
  status?: string;
  signalStrength?: number | string | null;
  signal_strength?: number | string | null;
}

interface UserNotification {
  id: number | string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  read_at?: string | null;
}

/* ============================================================
   THEME
============================================================ */

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#E8EEE9';
const BACKGROUND = '#F5F8F6';

const emptyPerformance: PerformanceData = {
  profits: 0,
  totalGain: 0,
  deposit: 0,
  availableBalance: 0,
  bonus: 0,
  referrerBonus: 0,
};

/* ============================================================
   REUSABLE FINANCIAL CARD
============================================================ */

interface FinancialCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
  accent?: string;
  onClick?: () => void;
}

const FinancialCard: React.FC<FinancialCardProps> = ({
  title,
  value,
  icon,
  description,
  accent = GREEN,
  onClick,
}) => (
  <Card
    elevation={0}
    onClick={onClick}
    sx={{
      height: '100%',
      border: `1px solid ${BORDER}`,
      borderRadius: 3,
      background: '#FFFFFF',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'all .2s ease',
      '&:hover': onClick
        ? {
            borderColor: GREEN,
            transform: 'translateY(-3px)',
            boxShadow: '0 12px 28px rgba(7,134,75,0.08)',
          }
        : {},
    }}
  >
    <CardContent sx={{ p: 2.5 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <Typography
          sx={{
            color: MUTED,
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 0.6,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            width: 43,
            height: 43,
            minWidth: 43,
            borderRadius: 2.5,
            background: PALE_GREEN,
            color: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography
        sx={{
          mt: 2,
          color: TEXT,
          fontSize: { xs: 21, sm: 24 },
          fontWeight: 900,
          letterSpacing: -0.5,
          overflowWrap: 'anywhere',
        }}
      >
        {value}
      </Typography>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mt: 1.2 }}
      >
        <Typography sx={{ color: MUTED, fontSize: 11 }}>
          {description}
        </Typography>

        {onClick && (
          <ArrowForwardIcon sx={{ fontSize: 16, color: GREEN }} />
        )}
      </Stack>
    </CardContent>
  </Card>
);

/* ============================================================
   SECTION TITLE
============================================================ */

const SectionTitle: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <Stack
    direction="row"
    justifyContent="space-between"
    alignItems="center"
    spacing={1}
    sx={{ mb: 2 }}
  >
    <Box>
      <Typography
        sx={{
          color: TEXT,
          fontSize: 19,
          fontWeight: 900,
        }}
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          sx={{
            color: MUTED,
            fontSize: 12,
            mt: 0.4,
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>

    {action}
  </Stack>
);

/* ============================================================
   SIDEBAR ITEM
============================================================ */

const SidebarItem: React.FC<{
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
  active?: boolean;
}> = ({ icon, title, onClick, active }) => (
  <Button
    fullWidth
    onClick={onClick}
    startIcon={icon}
    sx={{
      justifyContent: 'flex-start',
      textTransform: 'none',
      px: 2,
      py: 1.3,
      mb: 0.5,
      borderRadius: 2,
      color: active ? DARK_GREEN : '#526158',
      background: active ? PALE_GREEN : 'transparent',
      fontWeight: active ? 900 : 700,
      '&:hover': {
        background: PALE_GREEN,
        color: DARK_GREEN,
      },
      '& .MuiButton-startIcon': {
        mr: 1.5,
      },
    }}
  >
    {title}
  </Button>
);

/* ============================================================
   MAIN DASHBOARD
============================================================ */

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    username: '',
    accountId: '',
  });

  const [performance, setPerformance] =
    useState<PerformanceData>(emptyPerformance);

  const [account, setAccount] = useState<AccountData | null>(null);

  const [notifications, setNotifications] =
    useState<UserNotification[]>([]);

  /* ==========================================================
     PROFILE
  ========================================================== */

  const loadProfile = () => {
    try {
      const keys = [
        'user',
        'currentUser',
        'authUser',
        'profile',
      ];

      let storedUser: any = null;

      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (!value) continue;

        try {
          const parsed = JSON.parse(value);

          if (parsed && typeof parsed === 'object') {
            storedUser = parsed;
            break;
          }
        } catch {
          continue;
        }
      }

      const token =
        localStorage.getItem('authToken') ||
        localStorage.getItem('accessToken') ||
        localStorage.getItem('token');

      let tokenUser: any = null;

      if (token) {
        try {
          const parts = token.split('.');

          if (parts.length === 3) {
            const normalized = parts[1]
              .replace(/-/g, '+')
              .replace(/_/g, '/');

            tokenUser = JSON.parse(atob(normalized));
          }
        } catch {
          tokenUser = null;
        }
      }

      const user = {
        ...(tokenUser || {}),
        ...(storedUser || {}),
      };

      const firstName = String(
        user.firstName || user.first_name || '',
      ).trim();

      const lastName = String(
        user.lastName || user.last_name || '',
      ).trim();

      setProfile({
        name: String(
          user.name ||
            user.fullName ||
            user.full_name ||
            `${firstName} ${lastName}`.trim(),
        ).trim(),

        email: String(
          user.email || user.emailAddress || '',
        ).trim(),

        username: String(
          user.username || user.userName || '',
        ).trim(),

        accountId: String(
          user.accountId ||
            user.account_id ||
            user.id ||
            user._id ||
            '',
        ).trim(),
      });
    } catch (profileError) {
      console.error('Profile loading error:', profileError);
    }
  };

  /* ==========================================================
     DASHBOARD DATA
  ========================================================== */

  const loadDashboardData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const [
        performanceResponse,
        accountResponse,
      ] = await Promise.all([
        apiClient.get('/portfolio/performance'),
        apiClient.get('/portfolio/account'),
      ]);

      const data = performanceResponse.data || {};
      const accountData =
        accountResponse.data?.account || null;

      setAccount(accountData);

      setPerformance({
        profits:
          Number(data.profits ?? accountData?.profits) || 0,

        totalGain:
          Number(data.totalGain) || 0,

        deposit:
          Number(data.deposit ?? accountData?.deposit) || 0,

        availableBalance:
          Number(
            data.availableBalance ??
              accountData?.availableBalance ??
              accountData?.balance,
          ) || 0,

        bonus:
          Number(data.bonus ?? accountData?.bonus) || 0,

        referrerBonus:
          Number(
            data.referrerBonus ?? accountData?.referrerBonus,
          ) || 0,
      });
    } catch (dashboardError: any) {
      console.error('Dashboard loading error:', dashboardError);

      if (dashboardError?.response?.status === 401) {
        setError(
          'Your login session has expired. Please log in again.',
        );
      } else {
        setError(
          dashboardError?.response?.data?.message ||
            dashboardError?.response?.data?.error ||
            'Unable to load your account information.',
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* ==========================================================
     NOTIFICATIONS
  ========================================================== */

  const loadNotifications = async () => {
    try {
      const response = await apiClient.get('/notifications');

      const data =
        response.data?.notifications ?? response.data;

      setNotifications(
        Array.isArray(data) ? data : [],
      );
    } catch (notificationError) {
      console.error(
        'Notification loading error:',
        notificationError,
      );
    }
  };

  useEffect(() => {
    loadProfile();
    loadDashboardData();
    loadNotifications();
  }, []);

  /* ==========================================================
     DISPLAY HELPERS
  ========================================================== */

  const displayName = useMemo(() => {
    return (
      profile.name ||
      profile.username ||
      'Account Holder'
    );
  }, [profile.name, profile.username]);

  const initials = useMemo(() => {
    const parts = displayName.trim().split(/\s+/);

    if (parts.length >= 2) {
      return (
        parts[0][0] + parts[parts.length - 1][0]
      ).toUpperCase();
    }

    return displayName.slice(0, 2).toUpperCase();
  }, [displayName]);

  const money = (value: number) => {
    const currency = account?.currency || 'USD';
    const safeValue = Number.isFinite(value) ? value : 0;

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

  const unreadCount = notifications.filter(
    (item) => !item.is_read,
  ).length;

  /*
   * Signal Strength is supplied by the backend.
   * This dashboard does not provide a customer editing control.
   */

  const rawSignal =
    account?.signalStrength ??
    account?.signal_strength;

  const parsedSignal =
    rawSignal === null || rawSignal === undefined ||
    rawSignal === ''
      ? null
      : Number(rawSignal);

  const signalAvailable =
    parsedSignal !== null &&
    Number.isFinite(parsedSignal);

  const signalPercentage = signalAvailable
    ? Math.min(100, Math.max(0, parsedSignal as number))
    : 0;

  const signalLabel = !signalAvailable
    ? 'Not available'
    : signalPercentage >= 75
      ? 'Strong'
      : signalPercentage >= 40
        ? 'Moderate'
        : 'Low';

  /* ==========================================================
     NAVIGATION
  ========================================================== */

  const navigateTo = (path: string) => {
    setMenuOpen(false);
    setProfileOpen(false);
    setNotificationsOpen(false);
    navigate(path);
  };

  const logout = () => {
    [
      'token',
      'accessToken',
      'authToken',
      'user',
      'currentUser',
      'authUser',
      'profile',
    ].forEach((key) => localStorage.removeItem(key));

    setMenuOpen(false);
    setProfileOpen(false);
    navigate('/login');
  };

  const goWallet = () => navigateTo('/wallet');
  const goSupport = () => navigateTo('/support');

  const panelSx = {
    border: `1px solid ${BORDER}`,
    borderRadius: 3,
    background: '#FFFFFF',
    boxShadow: '0 4px 18px rgba(20,50,30,0.035)',
  };

  /* ==========================================================
     SIDEBAR
  ========================================================== */

  const sidebar = (
    <Box
      sx={{
        width: { xs: '84vw', sm: 290 },
        maxWidth: 310,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#FFFFFF',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 2,
          py: 2,
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Box
          component="img"
          src={logo}
          alt="Global Digital Market"
          sx={{
            width: 185,
            height: 48,
            objectFit: 'contain',
          }}
        />

        <IconButton onClick={() => setMenuOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        <Typography
          sx={{
            px: 1,
            py: 1.5,
            color: '#91A198',
            fontSize: 10,
            fontWeight: 900,
            letterSpacing: 1,
          }}
        >
          MAIN MENU
        </Typography>

        <SidebarItem
          icon={<DashboardIcon />}
          title="Dashboard"
          active
          onClick={() => navigateTo('/dashboard')}
        />

        <SidebarItem
          icon={<AccountBalanceWalletIcon />}
          title="Wallet & Deposits"
          onClick={goWallet}
        />

        <SidebarItem
          icon={<PersonOutlineIcon />}
          title="My Profile"
          onClick={() => navigateTo('/profile')}
        />

        <SidebarItem
          icon={<VerifiedUserIcon />}
          title="KYC Verification"
          onClick={() => navigateTo('/kyc')}
        />

        <SidebarItem
          icon={<SecurityIcon />}
          title="Security"
          onClick={() => navigateTo('/security')}
        />

        <SidebarItem
          icon={<SettingsIcon />}
          title="Settings"
          onClick={() => navigateTo('/settings')}
        />

        <Divider sx={{ my: 2, borderColor: BORDER }} />

        <Typography
          sx={{
            px: 1,
            py: 1.5,
            color: '#91A198',
            fontSize: 10,
            fontWeight: 900,
            letterSpacing: 1,
          }}
        >
          CUSTOMER SUPPORT
        </Typography>

        <SidebarItem
          icon={<SupportAgentIcon />}
          title="Contact Support"
          onClick={goSupport}
        />
      </Box>

      <Box sx={{ p: 2, borderTop: `1px solid ${BORDER}` }}>
        <Button
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={logout}
          sx={{
            color: '#D34C56',
            border: '1px solid #F2DADD',
            borderRadius: 2,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 800,
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  /* ==========================================================
     MAIN UI
  ========================================================== */

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: BACKGROUND,
        color: TEXT,
        pb: 5,
      }}
    >
      {/* MAIN SIDEBAR */}

      <Drawer
        anchor="left"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        PaperProps={{ sx: { border: 0 } }}
      >
        {sidebar}
      </Drawer>

      {/* TOP NAVIGATION */}

      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(14px)',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ py: 1.2 }}
          >
            <IconButton
              onClick={() => setMenuOpen(true)}
              sx={{
                color: DARK_GREEN,
                background: PALE_GREEN,
                borderRadius: 2,
              }}
            >
              <MenuIcon />
            </IconButton>

            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Box
                component="img"
                src={logo}
                alt="Global Digital Market"
                sx={{
                  width: { xs: 145, sm: 185 },
                  height: { xs: 38, sm: 46 },
                  objectFit: 'contain',
                  display: 'block',
                }}
              />

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 9,
                  letterSpacing: 0.8,
                }}
              >
                YOUR ACCOUNT DASHBOARD
              </Typography>
            </Box>

            <IconButton
              aria-label="Refresh dashboard"
              onClick={() => loadDashboardData(true)}
              disabled={loading || refreshing}
              sx={{ color: DARK_GREEN }}
            >
              {refreshing ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <RefreshIcon />
              )}
            </IconButton>

            <IconButton
              aria-label="Notifications"
              onClick={() => setNotificationsOpen(true)}
              sx={{ color: TEXT }}
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsNoneIcon />
              </Badge>
            </IconButton>

            <Button
              onClick={() => setProfileOpen(true)}
              sx={{ minWidth: 0, p: 0.3 }}
            >
              <Avatar
                sx={{
                  width: 39,
                  height: 39,
                  fontSize: 13,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  background: `linear-gradient(135deg,${GREEN},${DARK_GREEN})`,
                }}
              >
                {initials}
              </Avatar>
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
        {/* WELCOME SECTION */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 3,
            overflow: 'hidden',
            background:
              'linear-gradient(115deg,#FFFFFF 0%,#EFFAF3 100%)',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box sx={{ maxWidth: 650 }}>
                <Chip
                  icon={<VerifiedUserIcon />}
                  label="ACCOUNT OVERVIEW"
                  size="small"
                  sx={{
                    color: DARK_GREEN,
                    background: PALE_GREEN,
                    fontWeight: 900,
                    mb: 1.8,
                  }}
                />

                <Typography
                  sx={{
                    color: TEXT,
                    fontSize: { xs: 26, sm: 34, md: 39 },
                    fontWeight: 900,
                    letterSpacing: -1,
                    lineHeight: 1.15,
                    overflowWrap: 'anywhere',
                  }}
                >
                  Welcome back, {displayName}
                </Typography>

                <Typography
                  sx={{
                    color: MUTED,
                    mt: 1.2,
                    fontSize: 14,
                    lineHeight: 1.7,
                  }}
                >
                  Here is your latest account and financial summary.
                </Typography>
              </Box>

              <Box
                sx={{
                  minWidth: { sm: 190 },
                  p: 2,
                  borderRadius: 3,
                  border: `1px solid ${BORDER}`,
                  background: '#FFFFFF',
                }}
              >
                <Typography
                  sx={{
                    color: MUTED,
                    fontSize: 10,
                    fontWeight: 900,
                    letterSpacing: 0.8,
                  }}
                >
                  ACCOUNT STATUS
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    color: TEXT,
                    fontWeight: 900,
                    fontSize: 16,
                  }}
                >
                  {account?.status || 'Status unavailable'}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {error && (
          <Alert
            severity="warning"
            onClose={() => setError('')}
            sx={{ mb: 2.5, borderRadius: 2 }}
          >
            {error}
          </Alert>
        )}

        {/* FINANCIAL OVERVIEW */}

        <SectionTitle
          title="My Financial Overview"
          subtitle="Your five account financial features"
        />

        {loading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              py: 6,
            }}
          >
            <CircularProgress sx={{ color: GREEN }} />
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(3,1fr)',
                xl: 'repeat(5,1fr)',
              },
              gap: 2,
              mb: 3.5,
            }}
          >
            <FinancialCard
              title="Profit"
              value={money(performance.profits || performance.totalGain)}
              icon={<TrendingUpIcon />}
              description="Your recorded profit"
            />

            <FinancialCard
              title="Deposit"
              value={money(performance.deposit)}
              icon={<AddCircleOutlineIcon />}
              description="Your recorded deposits"
              onClick={goWallet}
            />

            <FinancialCard
              title="Account Balance"
              value={money(performance.availableBalance)}
              icon={<AccountBalanceWalletIcon />}
              description="Your available balance"
            />

            <FinancialCard
              title="Bonus"
              value={money(performance.bonus)}
              icon={<CardGiftcardIcon />}
              description="Your account bonus"
            />

            <FinancialCard
              title="Referral Bonus"
              value={money(performance.referrerBonus)}
              icon={<PeopleAltIcon />}
              description="Your referral rewards"
            />
          </Box>
        )}

        {/* SIGNAL STRENGTH - SEPARATE SECTION */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 3.5,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              height: 5,
              background: `linear-gradient(90deg,${DARK_GREEN},${GREEN})`,
            }}
          />

          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
              spacing={2}
              sx={{ mb: 3 }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 49,
                    height: 49,
                    borderRadius: 2.5,
                    background: PALE_GREEN,
                    color: GREEN,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <SignalCellularAltIcon sx={{ fontSize: 29 }} />
                </Box>

                <Box>
                  <Typography
                    sx={{
                      color: TEXT,
                      fontWeight: 900,
                      fontSize: 20,
                    }}
                  >
                    Signal Strength
                  </Typography>

                  <Typography
                    sx={{
                      color: MUTED,
                      fontSize: 12,
                      mt: 0.4,
                    }}
                  >
                    Your current signal strength level
                  </Typography>
                </Box>
              </Stack>

              <Chip
                label={signalLabel}
                sx={{
                  color: signalAvailable ? DARK_GREEN : MUTED,
                  background: signalAvailable ? PALE_GREEN : '#F0F3F1',
                  fontWeight: 900,
                }}
              />
            </Stack>

            <Stack
              direction="row"
              alignItems="baseline"
              spacing={0.5}
              sx={{ mb: 1.5 }}
            >
              <Typography
                sx={{
                  color: TEXT,
                  fontSize: { xs: 43, sm: 54 },
                  fontWeight: 900,
                  letterSpacing: -2,
                }}
              >
                {signalAvailable
                  ? signalPercentage.toFixed(1)
                  : '--'}
              </Typography>

              <Typography
                sx={{
                  color: GREEN,
                  fontSize: 23,
                  fontWeight: 900,
                }}
              >
                %
              </Typography>
            </Stack>

            <LinearProgress
              variant={signalAvailable ? 'determinate' : 'indeterminate'}
              value={signalPercentage}
              sx={{
                height: 13,
                borderRadius: 10,
                background: '#EAF0EC',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 10,
                  background: `linear-gradient(90deg,${DARK_GREEN},${GREEN})`,
                },
              }}
            />

            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{ mt: 1 }}
            >
              <Typography sx={{ color: MUTED, fontSize: 10 }}>
                0%
              </Typography>

              <Typography sx={{ color: MUTED, fontSize: 10 }}>
                100%
              </Typography>
            </Stack>

            <Divider sx={{ my: 2.5, borderColor: BORDER }} />

            <Stack
              direction="row"
              alignItems="flex-start"
              spacing={1}
            >
              <VerifiedUserIcon
                sx={{
                  color: GREEN,
                  fontSize: 19,
                  mt: 0.1,
                }}
              />

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 11,
                  lineHeight: 1.7,
                }}
              >
                Signal Strength is managed by the administration.
                Customers can view their percentage but cannot
                change or increase it.
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* DEPOSIT ACTION */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 3,
            background: '#F0FAF4',
            borderColor: '#DDEDE2',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Stack
                  direction="row"
                  spacing={1.2}
                  alignItems="center"
                >
                  <AccountBalanceWalletIcon
                    sx={{ color: GREEN, fontSize: 28 }}
                  />

                  <Typography
                    sx={{
                      color: TEXT,
                      fontSize: 19,
                      fontWeight: 900,
                    }}
                  >
                    Add Funds to Your Account
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    color: MUTED,
                    mt: 1,
                    fontSize: 12,
                    lineHeight: 1.7,
                  }}
                >
                  Visit your wallet to view available deposit options.
                </Typography>
              </Box>

              <Button
                variant="contained"
                startIcon={<AddCircleOutlineIcon />}
                endIcon={<ArrowForwardIcon />}
                onClick={goWallet}
                sx={{
                  background: GREEN,
                  color: '#FFFFFF',
                  px: 3,
                  py: 1.3,
                  fontWeight: 900,
                  textTransform: 'none',
                  borderRadius: 2,
                  '&:hover': {
                    background: DARK_GREEN,
                  },
                }}
              >
                Make a Deposit
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {/* CUSTOMER SUPPORT */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            background: '#FFFFFF',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.2}
                >
                  <SupportAgentIcon
                    sx={{ color: GREEN, fontSize: 29 }}
                  />

                  <Typography
                    sx={{
                      color: TEXT,
                      fontSize: 19,
                      fontWeight: 900,
                    }}
                  >
                    Need Assistance?
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    color: MUTED,
                    fontSize: 12,
                    mt: 1,
                    lineHeight: 1.7,
                  }}
                >
                  Our support team is available to assist with your account.
                </Typography>
              </Box>

              <Button
                variant="contained"
                startIcon={<ChatOutlinedIcon />}
                onClick={goSupport}
                sx={{
                  background: GREEN,
                  color: '#FFFFFF',
                  px: 2.5,
                  py: 1.2,
                  fontWeight: 900,
                  textTransform: 'none',
                  '&:hover': {
                    background: DARK_GREEN,
                  },
                }}
              >
                Contact Support
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Typography
          sx={{
            color: '#91A198',
            fontSize: 10,
            textAlign: 'center',
            mt: 3,
          }}
        >
          Global Digital Market
        </Typography>
      </Container>

      {/* PROFILE DRAWER */}

      <Drawer
        anchor="right"
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '88vw', sm: 380 },
            maxWidth: 380,
            background: '#FFFFFF',
          },
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 3 }}
          >
            <Typography
              sx={{
                color: TEXT,
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              My Profile
            </Typography>

            <IconButton onClick={() => setProfileOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>

          <Stack alignItems="center" spacing={1.2} sx={{ mb: 3 }}>
            <Avatar
              sx={{
                width: 82,
                height: 82,
                fontSize: 27,
                fontWeight: 900,
                color: '#FFFFFF',
                background: `linear-gradient(135deg,${GREEN},${DARK_GREEN})`,
              }}
            >
              {initials}
            </Avatar>

            <Typography
              sx={{
                color: TEXT,
                fontSize: 21,
                fontWeight: 900,
                textAlign: 'center',
              }}
            >
              {displayName}
            </Typography>

            <Typography
              sx={{
                color: MUTED,
                fontSize: 12,
                textAlign: 'center',
                wordBreak: 'break-word',
              }}
            >
              {profile.email || 'Email not available'}
            </Typography>
          </Stack>

          {[
            ['Username', profile.username || 'Not available'],
            ['Account ID', profile.accountId || 'Not available'],
            ['Account Balance', money(performance.availableBalance)],
          ].map(([title, value]) => (
            <Box
              key={title}
              sx={{
                p: 1.8,
                mb: 1.5,
                borderRadius: 2.5,
                background: '#F7FAF8',
                border: `1px solid ${BORDER}`,
              }}
            >
              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 10,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                {title}
              </Typography>

              <Typography
                sx={{
                  color: TEXT,
                  fontSize: 13,
                  fontWeight: 800,
                  mt: 0.5,
                  wordBreak: 'break-word',
                }}
              >
                {value}
              </Typography>
            </Box>
          ))}

          <Button
            fullWidth
            onClick={() => navigateTo('/profile')}
            startIcon={<PersonOutlineIcon />}
            sx={{
              mt: 1,
              color: DARK_GREEN,
              border: `1px solid ${BORDER}`,
              textTransform: 'none',
              py: 1.2,
              fontWeight: 800,
            }}
          >
            Manage Profile
          </Button>

          <Button
            fullWidth
            onClick={goSupport}
            startIcon={<SupportAgentIcon />}
            sx={{
              mt: 1.5,
              color: TEXT,
              border: `1px solid ${BORDER}`,
              textTransform: 'none',
              py: 1.2,
              fontWeight: 800,
            }}
          >
            Contact Support
          </Button>

          <Button
            fullWidth
            onClick={logout}
            startIcon={<LogoutIcon />}
            sx={{
              mt: 2,
              color: '#D34C56',
              border: '1px solid #F2DADD',
              textTransform: 'none',
              py: 1.2,
              fontWeight: 800,
            }}
          >
            Logout
          </Button>
        </Box>
      </Drawer>

      {/* NOTIFICATIONS DRAWER */}

      <Drawer
        anchor="right"
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '90vw', sm: 400 },
            maxWidth: 400,
            background: '#FFFFFF',
          },
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography
                sx={{
                  color: TEXT,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                Notifications
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 11,
                  mt: 0.3,
                }}
              >
                {unreadCount} unread notification
                {unreadCount === 1 ? '' : 's'}
              </Typography>
            </Box>

            <IconButton onClick={() => setNotificationsOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>

          {notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', mt: 8 }}>
              <NotificationsNoneIcon
                sx={{ fontSize: 44, color: '#B8C9BE' }}
              />

              <Typography
                sx={{
                  color: TEXT,
                  fontWeight: 800,
                  mt: 1,
                }}
              >
                No notifications yet
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 12,
                  mt: 0.5,
                }}
              >
                Your account notifications will appear here.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {notifications.map((notification) => (
                <Card
                  key={notification.id}
                  elevation={0}
                  sx={{
                    border: `1px solid ${
                      notification.is_read ? BORDER : '#B9DEC7'
                    }`,
                    borderRadius: 2.5,
                    background: notification.is_read
                      ? '#FFFFFF'
                      : '#F0FAF4',
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Typography
                        sx={{
                          color: TEXT,
                          fontSize: 13,
                          fontWeight: 900,
                        }}
                      >
                        {notification.title}
                      </Typography>

                      {!notification.is_read && (
                        <Box
                          sx={{
                            width: 7,
                            height: 7,
                            minWidth: 7,
                            borderRadius: '50%',
                            background: GREEN,
                            mt: 0.7,
                          }}
                        />
                      )}
                    </Stack>

                    <Typography
                      sx={{
                        color: MUTED,
                        fontSize: 12,
                        lineHeight: 1.6,
                        mt: 0.7,
                      }}
                    >
                      {notification.message}
                    </Typography>

                    <Typography
                      sx={{
                        color: '#91A198',
                        display: 'block',
                        fontSize: 10,
                        mt: 1.2,
                      }}
                    >
                      {notification.created_at
                        ? new Date(
                            notification.created_at,
                          ).toLocaleString()
                        : ''}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      </Drawer>
    </Box>
  );
};

export default Dashboard;
