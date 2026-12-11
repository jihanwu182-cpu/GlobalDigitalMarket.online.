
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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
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
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';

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

interface InvestmentPlan {
  id: number | string;
  name: string;
  description?: string;
  minimumAmount?: number;
  maximumAmount?: number;
  min_amount?: number;
  max_amount?: number;
  profitRate?: number;
  profit_rate?: number;
  duration?: number | string;
  duration_days?: number;
  durationDays?: number;
  currency?: string;
  status?: string;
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
  deposit: 0,
  availableBalance: 0,
  bonus: 0,
  referrerBonus: 0,
};

/* ============================================================
   FINANCIAL CARD
============================================================ */

interface FinancialCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}

const FinancialCard: React.FC<FinancialCardProps> = ({
  title,
  value,
  icon,
  description,
}) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      border: `1px solid ${BORDER}`,
      borderRadius: 3,
      background: '#FFFFFF',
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
            color: GREEN,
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

      <Typography sx={{ color: MUTED, fontSize: 11, mt: 1.2 }}>
        {description}
      </Typography>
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
      <Typography sx={{ color: TEXT, fontSize: 19, fontWeight: 900 }}>
        {title}
      </Typography>

      {subtitle && (
        <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.4 }}>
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

  // Global Signal Strength shared by all customers.
  const [globalSignalStrength, setGlobalSignalStrength] = useState(10);

  const [notifications, setNotifications] =
    useState<UserNotification[]>([]);

  // Investment plans
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState('');

  const [selectedPlan, setSelectedPlan] =
    useState<InvestmentPlan | null>(null);

  const [investmentAmount, setInvestmentAmount] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [investmentMessage, setInvestmentMessage] = useState('');
  const [investmentError, setInvestmentError] = useState('');

  /* ==========================================================
     PROFILE
  ========================================================== */

  const loadProfile = () => {
    try {
      const keys = ['user', 'currentUser', 'authUser', 'profile'];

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
      const accountData = accountResponse.data?.account || null;

      setAccount(accountData);

      setPerformance({
        profits:
          Number(data.profits ?? accountData?.profits) || 0,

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
     GLOBAL SIGNAL STRENGTH
     Same percentage for every customer.
  ========================================================== */

  const loadGlobalSignalStrength = async () => {
    try {
      const response = await apiClient.get(
        '/users/global-signal-strength'
      );

      const data = response.data;

      if (data?.configured !== true) {
        return;
      }

      const strength = Number(data.strength);

      if (
        Number.isInteger(strength) &&
        strength >= 0 &&
        strength <= 100
      ) {
        setGlobalSignalStrength(strength);
      }
    } catch (signalError) {
      console.error(
        'Global signal strength loading error:',
        signalError
      );
    }
  };

  /* ==========================================================
     INVESTMENT PLANS
     Admin-created plans are read from the backend.
  ========================================================== */

  const loadInvestmentPlans = async () => {
    try {
      setPlansLoading(true);
      setPlansError('');

      const response = await apiClient.get('/investment/plans');

      const data =
        response.data?.plans ??
        response.data?.data ??
        response.data;

      setPlans(Array.isArray(data) ? data : []);
    } catch (planError: any) {
      console.error('Investment plans loading error:', planError);

      setPlans([]);
      setPlansError(
        planError?.response?.data?.message ||
          'Investment plans are currently unavailable.',
      );
    } finally {
      setPlansLoading(false);
    }
  };

  const getPlanMinimum = (plan: InvestmentPlan) =>
    Number(plan.minimumAmount ?? plan.min_amount ?? 0);

  const getPlanMaximum = (plan: InvestmentPlan) =>
    Number(plan.maximumAmount ?? plan.max_amount ?? 0);

  const getPlanRate = (plan: InvestmentPlan) =>
    Number(plan.profitRate ?? plan.profit_rate ?? 0);

  const getPlanDuration = (plan: InvestmentPlan) =>
    plan.duration ??
    plan.duration_days ??
    plan.durationDays ??
    'Not specified';

  const openPlanSubscription = (plan: InvestmentPlan) => {
    setSelectedPlan(plan);
    setInvestmentAmount(String(getPlanMinimum(plan) || ''));
    setInvestmentMessage('');
    setInvestmentError('');
  };

  const closePlanSubscription = () => {
    if (subscribing) return;

    setSelectedPlan(null);
    setInvestmentAmount('');
    setInvestmentMessage('');
    setInvestmentError('');
  };

  const subscribeToPlan = async () => {
    if (!selectedPlan) return;

    const amount = Number(investmentAmount);
    const minimum = getPlanMinimum(selectedPlan);
    const maximum = getPlanMaximum(selectedPlan);

    if (!Number.isFinite(amount) || amount <= 0) {
      setInvestmentError('Enter a valid subscription amount.');
      return;
    }

    if (minimum > 0 && amount < minimum) {
      setInvestmentError(
        `The minimum amount for this plan is ${money(minimum)}.`,
      );
      return;
    }

    if (maximum > 0 && amount > maximum) {
      setInvestmentError(
        `The maximum amount for this plan is ${money(maximum)}.`,
      );
      return;
    }

    try {
      setSubscribing(true);
      setInvestmentError('');
      setInvestmentMessage('');

      await apiClient.post('/investment/subscribe', {
        planId: selectedPlan.id,
        amount,
      });

      setInvestmentMessage(
        'Your subscription request has been submitted successfully.',
      );

      setSelectedPlan(null);
      setInvestmentAmount('');

      await loadDashboardData(true);
    } catch (subscriptionError: any) {
      console.error(
        'Investment subscription error:',
        subscriptionError,
      );

      setInvestmentError(
        subscriptionError?.response?.data?.message ||
          subscriptionError?.response?.data?.error ||
          'Unable to submit your subscription. Please try again.',
      );
    } finally {
      setSubscribing(false);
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

      setNotifications(Array.isArray(data) ? data : []);
    } catch (notificationError) {
      console.error(
        'Notification loading error:',
        notificationError,
      );
    }
  };

  /* ==========================================================
     INITIAL LOADING
  ========================================================== */

  useEffect(() => {
    loadProfile();
    loadDashboardData();
    loadNotifications();
    loadInvestmentPlans();
    loadGlobalSignalStrength();
  }, []);

  /* ==========================================================
     AUTOMATIC GLOBAL SIGNAL REFRESH
     Refresh every 15 seconds while dashboard is mounted.
  ========================================================== */

  useEffect(() => {
    const signalInterval = window.setInterval(() => {
      loadGlobalSignalStrength();
    }, 15000);

    return () => {
      window.clearInterval(signalInterval);
    };
  }, []);

  /* ==========================================================
     DISPLAY HELPERS
  ========================================================== */

  const displayName = useMemo(() => {
    return profile.name || profile.username || 'Account Holder';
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

  /* ==========================================================
     GLOBAL SIGNAL STRENGTH DISPLAY
  ========================================================== */

  const signalStatus =
    globalSignalStrength < 30
      ? 'Weak'
      : globalSignalStrength < 70
        ? 'Medium'
        : 'Strong';

  const signalColor =
    globalSignalStrength < 30
      ? '#D32F2F'
      : globalSignalStrength < 70
        ? '#ED9B18'
        : '#07864B';

  const signalBackground =
    globalSignalStrength < 30
      ? '#FDECEC'
      : globalSignalStrength < 70
        ? '#FFF4DF'
        : '#E9F7EF';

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
          icon={<TrendingUpIcon />}
          title="Investment Plans"
          onClick={() => {
            setMenuOpen(false);
            document.getElementById('investment-plans')?.scrollIntoView({
              behavior: 'smooth',
            });
          }}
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
              onClick={() => {
                loadDashboardData(true);
                loadInvestmentPlans();
                loadNotifications();
                loadGlobalSignalStrength();
              }}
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

        {investmentMessage && (
          <Alert
            severity="success"
            onClose={() => setInvestmentMessage('')}
            sx={{ mb: 2.5, borderRadius: 2 }}
          >
            {investmentMessage}
          </Alert>
        )}

        {/* FIVE FINANCIAL CARDS */}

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
              value={money(performance.profits)}
              icon={<TrendingUpIcon />}
              description="Your recorded profit"
            />

            <FinancialCard
              title="Account Balance"
              value={money(performance.availableBalance)}
              icon={<AccountBalanceWalletIcon />}
              description="Your available balance"
            />

            <FinancialCard
              title="Deposit"
              value={money(performance.deposit)}
              icon={<AddCircleOutlineIcon />}
              description="Your recorded deposits"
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

        {/* DEPOSIT AND WITHDRAW ACTIONS */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 3.5,
            background: '#F0FAF4',
            borderColor: '#DDEDE2',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={2.5}
            >
              <Box>
                <Typography
                  sx={{
                    color: TEXT,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  Manage Your Funds
                </Typography>

                <Typography
                  sx={{
                    color: MUTED,
                    mt: 0.8,
                    fontSize: 12,
                    lineHeight: 1.7,
                  }}
                >
                  Deposit funds or request a withdrawal using the
                  methods made available by the administration.
                </Typography>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ width: { xs: '100%', md: 'auto' } }}
              >
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={goWallet}
                  sx={{
                    background: GREEN,
                    color: '#FFFFFF',
                    px: 3,
                    py: 1.4,
                    minWidth: 155,
                    fontWeight: 900,
                    textTransform: 'none',
                    borderRadius: 2,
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
                  startIcon={<RemoveCircleOutlineIcon />}
                  onClick={goWallet}
                  sx={{
                    color: DARK_GREEN,
                    borderColor: GREEN,
                    px: 3,
                    py: 1.4,
                    minWidth: 155,
                    fontWeight: 900,
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: DARK_GREEN,
                      background: PALE_GREEN,
                    },
                  }}
                >
                  Withdraw
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* GLOBAL SIGNAL STRENGTH */}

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
              background: signalColor,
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
                    background: signalBackground,
                    color: signalColor,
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
                    Global Signal Strength
                  </Typography>

                  <Typography
                    sx={{
                      color: MUTED,
                      fontSize: 12,
                      mt: 0.4,
                    }}
                  >
                    Current global signal strength level
                  </Typography>
                </Box>
              </Stack>

              <Chip
                label={signalStatus}
                sx={{
                  color: signalColor,
                  background: signalBackground,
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
                  color: signalColor,
                  fontSize: { xs: 43, sm: 54 },
                  fontWeight: 900,
                  letterSpacing: -2,
                }}
              >
                {globalSignalStrength}
              </Typography>

              <Typography
                sx={{
                  color: signalColor,
                  fontSize: 23,
                  fontWeight: 900,
                }}
              >
                %
              </Typography>
            </Stack>

            <LinearProgress
              variant="determinate"
              value={globalSignalStrength}
              sx={{
                height: 13,
                borderRadius: 10,
                background: '#EAF0EC',

                '& .MuiLinearProgress-bar': {
                  borderRadius: 10,
                  background: signalColor,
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

            <Stack direction="row" alignItems="flex-start" spacing={1}>
              <VerifiedUserIcon
                sx={{
                  color: signalColor,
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
                Customers can view their global signal percentage.
                This value is shared across all customer accounts.
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* INVESTMENT PLANS */}

        <Box id="investment-plans" sx={{ mb: 3.5 }}>
          <SectionTitle
            title="Investment Plans"
            subtitle="Choose from the plans made available by the administration"
            action={
              <Button
                size="small"
                onClick={loadInvestmentPlans}
                disabled={plansLoading}
                startIcon={<RefreshIcon />}
                sx={{
                  color: DARK_GREEN,
                  fontWeight: 800,
                  textTransform: 'none',
                }}
              >
                Refresh
              </Button>
            }
          />

          {plansLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                py: 5,
              }}
            >
              <CircularProgress sx={{ color: GREEN }} />
            </Box>
          ) : plansError ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {plansError}
            </Alert>
          ) : plans.length === 0 ? (
            <Card elevation={0} sx={{ ...panelSx }}>
              <CardContent
                sx={{
                  p: 4,
                  textAlign: 'center',
                }}
              >
                <TrendingUpIcon
                  sx={{
                    color: '#A7B9AE',
                    fontSize: 43,
                    mb: 1,
                  }}
                />

                <Typography
                  sx={{
                    color: TEXT,
                    fontWeight: 900,
                    fontSize: 16,
                  }}
                >
                  No investment plans available
                </Typography>

                <Typography
                  sx={{
                    color: MUTED,
                    fontSize: 12,
                    mt: 0.8,
                  }}
                >
                  Investment plans published by the administration
                  will appear here.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2,1fr)',
                  lg: 'repeat(3,1fr)',
                },
                gap: 2,
              }}
            >
              {plans.map((plan) => {
                const minimum = getPlanMinimum(plan);
                const maximum = getPlanMaximum(plan);
                const rate = getPlanRate(plan);

                return (
                  <Card
                    key={plan.id}
                    elevation={0}
                    sx={{
                      ...panelSx,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        height: 5,
                        background: `linear-gradient(90deg,${DARK_GREEN},${GREEN})`,
                      }}
                    />

                    <CardContent
                      sx={{
                        p: 2.5,
                        display: 'flex',
                        flexDirection: 'column',
                        flexGrow: 1,
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1}
                      >
                        <Typography
                          sx={{
                            color: TEXT,
                            fontSize: 18,
                            fontWeight: 900,
                          }}
                        >
                          {plan.name || 'Investment Plan'}
                        </Typography>

                        <Chip
                          size="small"
                          label="Available"
                          sx={{
                            background: PALE_GREEN,
                            color: DARK_GREEN,
                            fontWeight: 800,
                          }}
                        />
                      </Stack>

                      <Typography
                        sx={{
                          color: MUTED,
                          fontSize: 12,
                          lineHeight: 1.7,
                          mt: 1,
                          minHeight: 40,
                        }}
                      >
                        {plan.description || 'View the plan details before subscribing.'}
                      </Typography>

                      <Divider sx={{ my: 2, borderColor: BORDER }} />

                      <Stack spacing={1.5}>
                        <Box>
                          <Typography
                            sx={{
                              color: MUTED,
                              fontSize: 10,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                            }}
                          >
                            Profit Rate
                          </Typography>

                          <Typography
                            sx={{
                              color: GREEN,
                              fontSize: 23,
                              fontWeight: 900,
                              mt: 0.3,
                            }}
                          >
                            {rate > 0 ? `${rate}%` : 'As specified'}
                          </Typography>
                        </Box>

                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          spacing={1}
                        >
                          <Box>
                            <Typography
                              sx={{
                                color: MUTED,
                                fontSize: 10,
                                fontWeight: 800,
                              }}
                            >
                              MINIMUM
                            </Typography>

                            <Typography
                              sx={{
                                color: TEXT,
                                fontSize: 13,
                                fontWeight: 900,
                                mt: 0.4,
                              }}
                            >
                              {minimum > 0 ? money(minimum) : 'Not specified'}
                            </Typography>
                          </Box>

                          <Box>
                            <Typography
                              sx={{
                                color: MUTED,
                                fontSize: 10,
                                fontWeight: 800,
                              }}
                            >
                              MAXIMUM
                            </Typography>

                            <Typography
                              sx={{
                                color: TEXT,
                                fontSize: 13,
                                fontWeight: 900,
                                mt: 0.4,
                              }}
                            >
                              {maximum > 0 ? money(maximum) : 'Not specified'}
                            </Typography>
                          </Box>
                        </Stack>

                        <Box>
                          <Typography
                            sx={{
                              color: MUTED,
                              fontSize: 10,
                              fontWeight: 800,
                            }}
                          >
                            DURATION
                          </Typography>

                          <Typography
                            sx={{
                              color: TEXT,
                              fontSize: 13,
                              fontWeight: 900,
                              mt: 0.4,
                            }}
                          >
                            {getPlanDuration(plan)}
                          </Typography>
                        </Box>
                      </Stack>

                      <Box sx={{ flexGrow: 1 }} />

                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<ShoppingCartOutlinedIcon />}
                        onClick={() => openPlanSubscription(plan)}
                        sx={{
                          mt: 2.5,
                          background: GREEN,
                          color: '#FFFFFF',
                          py: 1.3,
                          fontWeight: 900,
                          textTransform: 'none',
                          borderRadius: 2,
                          '&:hover': {
                            background: DARK_GREEN,
                          },
                        }}
                      >
                        Subscribe to Plan
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>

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

      {/* SUBSCRIBE TO PLAN DIALOG */}

      <Dialog
        open={Boolean(selectedPlan)}
        onClose={closePlanSubscription}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          sx={{
            color: TEXT,
            fontWeight: 900,
          }}
        >
          Subscribe to {selectedPlan?.name || 'Investment Plan'}
        </DialogTitle>

        <DialogContent>
          <Typography
            sx={{
              color: MUTED,
              fontSize: 12,
              lineHeight: 1.7,
              mb: 2,
            }}
          >
            Enter the amount you want to subscribe with. Review
            the plan terms before confirming your subscription.
          </Typography>

          {selectedPlan && (
            <Box
              sx={{
                background: '#F5FAF6',
                border: `1px solid ${BORDER}`,
                borderRadius: 2,
                p: 1.8,
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  color: TEXT,
                  fontWeight: 900,
                  fontSize: 13,
                }}
              >
                Plan details
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 12,
                  mt: 0.8,
                }}
              >
                Profit rate: {getPlanRate(selectedPlan) > 0
                  ? `${getPlanRate(selectedPlan)}%`
                  : 'As specified in plan terms'}
              </Typography>

              <Typography
                sx={{
                  color: MUTED,
                  fontSize: 12,
                  mt: 0.5,
                }}
              >
                Duration: {getPlanDuration(selectedPlan)}
              </Typography>
            </Box>
          )}

          <TextField
            fullWidth
            label="Subscription Amount"
            type="number"
            value={investmentAmount}
            onChange={(event) => setInvestmentAmount(event.target.value)}
            inputProps={{ min: 0, step: '0.01' }}
            helperText={
              selectedPlan && getPlanMinimum(selectedPlan) > 0
                ? `Minimum: ${money(getPlanMinimum(selectedPlan))}${
                    getPlanMaximum(selectedPlan) > 0
                      ? ` | Maximum: ${money(getPlanMaximum(selectedPlan))}`
                      : ''
                  }`
                : 'Enter your subscription amount.'
            }
            sx={{
              mt: 1,
              '& .MuiOutlinedInput-root.Mui-focused fieldset': {
                borderColor: GREEN,
              },
              '& label.Mui-focused': {
                color: GREEN,
              },
            }}
          />

          {investmentError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {investmentError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button
            onClick={closePlanSubscription}
            disabled={subscribing}
            sx={{
              color: MUTED,
              fontWeight: 800,
              textTransform: 'none',
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={subscribeToPlan}
            disabled={subscribing}
            sx={{
              background: GREEN,
              fontWeight: 900,
              textTransform: 'none',
              '&:hover': {
                background: DARK_GREEN,
              },
            }}
          >
            {subscribing ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Confirm Subscription'
            )}
          </Button>
        </DialogActions>
      </Dialog>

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
