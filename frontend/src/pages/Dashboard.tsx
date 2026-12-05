
import React, { useEffect, useMemo, useState } from 'react';
import logo from '../GlobalDigitalMarket-logo-clean.png';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PieChartIcon from '@mui/icons-material/PieChart';
import CandlestickChartIcon from '@mui/icons-material/CandlestickChart';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SecurityIcon from '@mui/icons-material/Security';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import PublicIcon from '@mui/icons-material/Public';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import { useNavigate } from 'react-router-dom';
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
  totalValue: number;
  totalGain: number;
  gainPercentage: number;
  deposit: number;
  profits: number;
  availableBalance: number;
  bonus: number;
  referrerBonus: number;
  buyingPower: number;
  marginAvailable: number;
  totalHoldingsValue: number;
}

interface AccountData {
  id?: number;
  balance?: number;
  deposit?: number;
  profits?: number;
  availableBalance?: number;
  bonus?: number;
  referrerBonus?: number;
  buyingPower?: number;
  marginAvailable?: number;
  status?: string;
  currency?: string;
}

interface Holding {
  id?: number;
  symbol: string;
  quantity: number;
  average_cost: number;
  current_price: number;
  market_value: number;
  gain_loss: number;
  gain_loss_percent: number;
  last_updated?: string;
}

interface Allocation {
  symbol: string;
  value: number;
  percentage: number;
}

interface UserNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  read_at?: string | null;
}

const GREEN = '#07864B';
const DARK_GREEN = '#056B3D';
const PALE_GREEN = '#E9F7EF';
const TEXT = '#17251D';
const MUTED = '#718078';
const BORDER = '#E8EEE9';
const BACKGROUND = '#F5F8F6';

const emptyPerformance: PerformanceData = {
  totalValue: 0,
  totalGain: 0,
  gainPercentage: 0,
  deposit: 0,
  profits: 0,
  availableBalance: 0,
  bonus: 0,
  referrerBonus: 0,
  buyingPower: 0,
  marginAvailable: 0,
  totalHoldingsValue: 0,
};

/* ============================================================
   REUSABLE COMPONENTS
============================================================ */

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  subtitle?: string;
  positive?: boolean;
  negative?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  positive,
  negative,
}) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      border: `1px solid ${BORDER}`,
      borderRadius: 3,
      background: '#fff',
    }}
  >
    <CardContent sx={{ p: 2.5 }}>
      <Stack direction="row" justifyContent="space-between" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: MUTED,
              fontSize: 11,
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              color: TEXT,
              fontSize: { xs: 19, sm: 23 },
              fontWeight: 900,
              mt: 1,
              overflowWrap: 'anywhere',
            }}
          >
            {value}
          </Typography>

          {subtitle && (
            <Typography
              sx={{
                mt: 0.7,
                fontSize: 11,
                fontWeight: 700,
                color: positive
                  ? GREEN
                  : negative
                    ? '#D64B55'
                    : MUTED,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            width: 44,
            height: 44,
            minWidth: 44,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: GREEN,
            background: PALE_GREEN,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

interface QuickCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

const QuickCard: React.FC<QuickCardProps> = ({
  icon,
  title,
  description,
  onClick,
}) => (
  <Card
    elevation={0}
    onClick={onClick}
    sx={{
      height: '100%',
      cursor: 'pointer',
      border: `1px solid ${BORDER}`,
      borderRadius: 3,
      transition: 'all .2s ease',
      '&:hover': {
        borderColor: GREEN,
        transform: 'translateY(-3px)',
        boxShadow: '0 10px 25px rgba(7,134,75,0.08)',
      },
    }}
  >
    <CardContent sx={{ p: 2.5 }}>
      <Box
        sx={{
          width: 46,
          height: 46,
          borderRadius: 2.5,
          background: PALE_GREEN,
          color: GREEN,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2,
        }}
      >
        {icon}
      </Box>

      <Typography sx={{ fontWeight: 900, color: TEXT, fontSize: 16 }}>
        {title}
      </Typography>

      <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.7, lineHeight: 1.6 }}>
        {description}
      </Typography>

      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 1.5 }}>
        <Typography sx={{ color: GREEN, fontSize: 12, fontWeight: 800 }}>
          Open
        </Typography>
        <ArrowForwardIcon sx={{ color: GREEN, fontSize: 16 }} />
      </Stack>
    </CardContent>
  </Card>
);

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
      <Typography sx={{ fontSize: 19, fontWeight: 900, color: TEXT }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography sx={{ fontSize: 12, color: MUTED, mt: 0.3 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
    {action}
  </Stack>
);

const SidebarHeading: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <Typography
    sx={{
      px: 2.5,
      pt: 2.5,
      pb: 1,
      color: '#91A198',
      fontSize: 10,
      fontWeight: 900,
      letterSpacing: 1,
    }}
  >
    {children}
  </Typography>
);

interface MenuItemProps {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
  active?: boolean;
  badge?: string;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  text,
  onClick,
  active,
  badge,
}) => (
  <Button
    fullWidth
    onClick={onClick}
    sx={{
      justifyContent: 'flex-start',
      color: active ? DARK_GREEN : '#526158',
      background: active ? PALE_GREEN : 'transparent',
      borderRadius: 2,
      px: 2,
      py: 1.25,
      minHeight: 46,
      textTransform: 'none',
      '&:hover': {
        background: PALE_GREEN,
        color: DARK_GREEN,
      },
    }}
  >
    <Box
      sx={{
        width: 34,
        display: 'flex',
        justifyContent: 'center',
        mr: 1,
      }}
    >
      {icon}
    </Box>

    <Typography
      sx={{
        fontSize: 13,
        fontWeight: active ? 900 : 700,
        flexGrow: 1,
        textAlign: 'left',
      }}
    >
      {text}
    </Typography>

    {badge && (
      <Chip
        label={badge}
        size="small"
        sx={{
          height: 21,
          background: '#F0F3F1',
          color: MUTED,
          fontSize: 9,
          fontWeight: 800,
        }}
      />
    )}
  </Button>
);

const MiniFinancial: React.FC<{ title: string; value: string }> = ({
  title,
  value,
}) => (
  <Box
    sx={{
      p: 1.8,
      borderRadius: 2.5,
      background: '#F7FAF8',
      border: `1px solid ${BORDER}`,
      minWidth: 0,
    }}
  >
    <Typography
      sx={{
        color: MUTED,
        fontSize: 9,
        fontWeight: 800,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
      }}
    >
      {title}
    </Typography>
    <Typography
      sx={{
        mt: 0.7,
        color: TEXT,
        fontSize: { xs: 12, sm: 15 },
        fontWeight: 900,
        overflowWrap: 'anywhere',
      }}
    >
      {value}
    </Typography>
  </Box>
);

const ProfileItem: React.FC<{ title: string; value: string }> = ({
  title,
  value,
}) => (
  <Box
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
        fontSize: 14,
        fontWeight: 700,
        mt: 0.5,
        wordBreak: 'break-word',
      }}
    >
      {value}
    </Typography>
  </Box>
);

/* ============================================================
   MAIN DASHBOARD
============================================================ */

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    username: '',
    accountId: '',
  });

  const [performance, setPerformance] =
    useState<PerformanceData>(emptyPerformance);

  const [account, setAccount] = useState<AccountData | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [allocation, setAllocation] = useState<Allocation[]>([]);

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

            const decoded = atob(normalized);
            tokenUser = JSON.parse(decoded);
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

      const combinedName = `${firstName} ${lastName}`.trim();

      setProfile({
        name: String(
          user.name ||
            user.fullName ||
            user.full_name ||
            combinedName ||
            '',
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
     DASHBOARD API
  ========================================================== */

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [
        performanceResponse,
        accountResponse,
        holdingsResponse,
        allocationResponse,
      ] = await Promise.all([
        apiClient.get('/portfolio/performance'),
        apiClient.get('/portfolio/account'),
        apiClient.get('/portfolio/holdings'),
        apiClient.get('/portfolio/allocation'),
      ]);

      const data = performanceResponse.data || {};

      setPerformance({
        totalValue: Number(data.totalValue) || 0,
        totalGain: Number(data.totalGain) || 0,
        gainPercentage: Number(data.gainPercentage) || 0,
        deposit: Number(data.deposit) || 0,
        profits: Number(data.profits) || 0,
        availableBalance: Number(data.availableBalance) || 0,
        bonus: Number(data.bonus) || 0,
        referrerBonus: Number(data.referrerBonus) || 0,
        buyingPower: Number(data.buyingPower) || 0,
        marginAvailable: Number(data.marginAvailable) || 0,
        totalHoldingsValue: Number(data.totalHoldingsValue) || 0,
      });

      setAccount(accountResponse.data?.account || null);

      const holdingsData =
        holdingsResponse.data?.holdings ??
        holdingsResponse.data;

      setHoldings(
        Array.isArray(holdingsData) ? holdingsData : [],
      );

      const allocationData =
        allocationResponse.data?.allocation ??
        allocationResponse.data;

      setAllocation(
        Array.isArray(allocationData) ? allocationData : [],
      );
    } catch (dashboardError: any) {
      console.error('Dashboard loading error:', dashboardError);

      if (dashboardError?.response?.status === 401) {
        setError(
          'Your login session has expired. Please login again.',
        );
      } else {
        setError(
          dashboardError?.response?.data?.message ||
            dashboardError?.response?.data?.error ||
            'Unable to load your dashboard data.',
        );
      }
    } finally {
      setLoading(false);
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
        'Failed to load notifications:',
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
    if (profile.name) return profile.name;
    if (profile.username) return profile.username;
    return 'Account Holder';
  }, [profile.name, profile.username]);

  const initials = useMemo(() => {
    const value = displayName.trim();
    if (!value) return 'A';

    const parts = value.split(/\s+/);

    if (parts.length >= 2) {
      return (
        parts[0][0] + parts[parts.length - 1][0]
      ).toUpperCase();
    }

    return value.slice(0, 2).toUpperCase();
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
      return `${currency} ${safeValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
  };

  const number = (value: number) => {
    if (!Number.isFinite(value)) return '0';

    return value.toLocaleString('en-US', {
      maximumFractionDigits: 4,
    });
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  /* ==========================================================
     NAVIGATION
  ========================================================== */

  const navigateTo = (path: string) => {
    setMenuOpen(false);
    setProfileOpen(false);
    navigate(path);
  };

  const goDashboard = () => navigateTo('/dashboard');
  const goWallet = () => navigateTo('/wallet');
  const goPortfolio = () => navigateTo('/portfolio');
  const goMarket = () => navigateTo('/market');
  const goTrading = () => navigateTo('/trading');
  const goStatement = () => navigateTo('/account-statement');
  const goSupport = () => navigateTo('/support');

  const logout = () => {
    const keys = [
      'token',
      'accessToken',
      'authToken',
      'user',
      'currentUser',
      'authUser',
      'profile',
    ];

    keys.forEach((key) => localStorage.removeItem(key));

    setMenuOpen(false);
    setProfileOpen(false);
    navigate('/login');
  };

  const showComingSoon = (message: string) => {
    setMenuOpen(false);
    setError(message);
  };

  const panelSx = {
    border: `1px solid ${BORDER}`,
    borderRadius: 3,
    background: '#fff',
    boxShadow: '0 4px 18px rgba(20,50,30,0.035)',
  };

  const cellSx = {
    color: TEXT,
    borderColor: BORDER,
    fontSize: 12,
    whiteSpace: 'nowrap',
  };

  /* ==========================================================
     SIDEBAR CONTENT
  ========================================================== */

  const sidebarContent = (
    <Box
      sx={{
        width: { xs: '84vw', sm: 290 },
        maxWidth: 310,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#fff',
        color: TEXT,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 2, borderBottom: `1px solid ${BORDER}` }}
      >
        <Box
          component="img"
          src={logo}
          alt="Global Digital Market"
          sx={{ width: 190, height: 48, objectFit: 'contain' }}
        />

        <IconButton onClick={() => setMenuOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb: 2 }}>
        <SidebarHeading>OVERVIEW</SidebarHeading>

        <MenuItem
          icon={<DashboardIcon />}
          text="Dashboard"
          active
          onClick={goDashboard}
        />

        <MenuItem
          icon={<ReceiptLongIcon />}
          text="Account Statement"
          onClick={goStatement}
        />

        <SidebarHeading>PORTFOLIO & INVESTMENTS</SidebarHeading>

        <MenuItem
          icon={<AutoGraphIcon />}
          text="Investment Plans"
          badge="Coming Soon"
          onClick={() =>
            showComingSoon('Investment Plans is being prepared.')
          }
        />

        <MenuItem
          icon={<PieChartIcon />}
          text="My Portfolio"
          onClick={goPortfolio}
        />

        <MenuItem
          icon={<ShowChartIcon />}
          text="Performance History"
          onClick={() =>
            showComingSoon(
              'Historical performance will appear when historical data is available.',
            )
          }
        />

        <SidebarHeading>TRADING & MARKETS</SidebarHeading>

        <MenuItem
          icon={<CandlestickChartIcon />}
          text="Markets"
          onClick={goMarket}
        />

        <MenuItem
          icon={<ShowChartIcon />}
          text="Trading"
          onClick={goTrading}
        />

        <MenuItem
          icon={<PersonOutlineIcon />}
          text="Copy Trading"
          badge="Pro"
          onClick={() =>
            showComingSoon('Copy Trading is being prepared.')
          }
        />

        <MenuItem
          icon={<AutoGraphIcon />}
          text="AI Trading"
          badge="AI"
          onClick={() =>
            showComingSoon('AI Trading is being prepared.')
          }
        />

        <SidebarHeading>MARKET INTELLIGENCE</SidebarHeading>

        <MenuItem
          icon={<TrendingUpIcon />}
          text="Premium Signals"
          badge="Premium"
          onClick={() =>
            showComingSoon('Premium Signals is being prepared.')
          }
        />

        <Divider sx={{ my: 1.5, borderColor: BORDER }} />

        <SidebarHeading>ACCOUNT</SidebarHeading>

        <MenuItem
          icon={<VerifiedUserIcon />}
          text="KYC Verification"
          onClick={() => navigateTo('/kyc')}
        />

        <MenuItem
          icon={<PersonOutlineIcon />}
          text="Profile"
          onClick={() => {
            setMenuOpen(false);
            setProfileOpen(true);
          }}
        />

        <MenuItem
          icon={<SecurityIcon />}
          text="Security"
          onClick={() => navigateTo('/security')}
        />

        <MenuItem
          icon={<SettingsIcon />}
          text="Settings"
          onClick={() => navigateTo('/settings')}
        />

        <SidebarHeading>SUPPORT</SidebarHeading>

        <MenuItem
          icon={<SupportAgentIcon />}
          text="Support"
          onClick={goSupport}
        />

        <MenuItem
          icon={<EmailOutlinedIcon />}
          text="Email Support"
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
            py: 1.1,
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
     MAIN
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
      {/* SIDEBAR */}

      <Drawer
        anchor="left"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        PaperProps={{ sx: { border: 0 } }}
      >
        {sidebarContent}
      </Drawer>

      {/* TOP BAR */}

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
                  mt: -0.2,
                }}
              >
                YOUR GLOBAL FINANCIAL DASHBOARD
              </Typography>
            </Box>

            <IconButton
              aria-label="notifications"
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
                  color: '#fff',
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
        {/* WELCOME */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 2.5,
            overflow: 'hidden',
            background:
              'linear-gradient(115deg,#FFFFFF 0%,#F0FAF4 100%)',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={2.5}
            >
              <Box sx={{ maxWidth: 650 }}>
                <Chip
                  icon={<PublicIcon />}
                  label="GLOBAL FINANCIAL MARKETS"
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
                    fontSize: { xs: 25, sm: 32, md: 38 },
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: -1,
                    color: TEXT,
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
                  Your account overview, portfolio and trading
                  workspace—all in one place.
                </Typography>
              </Box>

              <Box
                sx={{
                  width: { xs: '100%', md: 245 },
                  p: 2.2,
                  borderRadius: 3,
                  border: '1px solid #DDEDE2',
                  background: '#fff',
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

                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ mt: 1 }}
                >
                  <Box
                    sx={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background:
                        account?.status?.toLowerCase() === 'active'
                          ? GREEN
                          : '#D6A33B',
                    }}
                  />
                  <Typography sx={{ color: TEXT, fontWeight: 900 }}>
                    {account?.status || 'Status unavailable'}
                  </Typography>
                </Stack>

                <Typography
                  sx={{ color: MUTED, fontSize: 11, mt: 0.8 }}
                >
                  Your account information is retrieved securely
                  from your account.
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {error && (
          <Alert
            severity="info"
            onClose={() => setError('')}
            sx={{ mb: 2.5, borderRadius: 2 }}
          >
            {error}
          </Alert>
        )}

        {/* PORTFOLIO VALUE */}

        <Card
          elevation={0}
          sx={{
            mb: 2.5,
            borderRadius: 3,
            overflow: 'hidden',
            color: '#fff',
            background: `linear-gradient(120deg,${DARK_GREEN},${GREEN})`,
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              spacing={3}
            >
              <Box>
                <Typography
                  sx={{
                    color: 'rgba(255,255,255,0.78)',
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 1,
                  }}
                >
                  TOTAL PORTFOLIO VALUE
                </Typography>

                {loading ? (
                  <CircularProgress
                    sx={{ color: '#fff', mt: 2 }}
                    size={30}
                  />
                ) : (
                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: { xs: 34, sm: 44, md: 52 },
                      fontWeight: 900,
                      letterSpacing: -1,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {money(performance.totalValue)}
                  </Typography>
                )}

                <Stack
                  direction="row"
                  spacing={1}
                  flexWrap="wrap"
                  useFlexGap
                  sx={{ mt: 2 }}
                >
                  <Chip
                    icon={
                      <VerifiedUserIcon
                        sx={{ color: `${GREEN} !important` }}
                      />
                    }
                    label="Account Overview"
                    size="small"
                    sx={{
                      color: DARK_GREEN,
                      background: '#fff',
                      fontWeight: 800,
                    }}
                  />

                  <Chip
                    icon={
                      performance.totalGain >= 0
                        ? <TrendingUpIcon />
                        : <TrendingDownIcon />
                    }
                    label={`${performance.gainPercentage.toFixed(2)}%`}
                    size="small"
                    sx={{
                      color: '#fff',
                      background: 'rgba(0,0,0,0.15)',
                      fontWeight: 800,
                    }}
                  />
                </Stack>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.2}
                alignSelf={{ xs: 'stretch', md: 'flex-end' }}
              >
                <Button
                  variant="contained"
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={goWallet}
                  sx={{
                    color: DARK_GREEN,
                    background: '#fff',
                    fontWeight: 900,
                    textTransform: 'none',
                    '&:hover': { background: '#EDF8F0' },
                  }}
                >
                  Deposit
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<RemoveCircleOutlineIcon />}
                  onClick={goWallet}
                  sx={{
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.65)',
                    fontWeight: 800,
                    textTransform: 'none',
                  }}
                >
                  Withdraw
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<SwapHorizIcon />}
                  onClick={goWallet}
                  sx={{
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.65)',
                    fontWeight: 800,
                    textTransform: 'none',
                  }}
                >
                  Transfer
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* FINANCIAL STATISTICS */}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              lg: 'repeat(4,1fr)',
            },
            gap: 2,
            mb: 2.5,
          }}
        >
          <StatCard
            title="Available Balance"
            value={money(performance.availableBalance)}
            icon={<AccountBalanceWalletIcon />}
            subtitle="Available to use"
          />

          <StatCard
            title="Total Profit / Loss"
            value={money(performance.totalGain)}
            icon={
              performance.totalGain >= 0
                ? <TrendingUpIcon />
                : <TrendingDownIcon />
            }
            subtitle={`${performance.gainPercentage.toFixed(2)}%`}
            positive={performance.totalGain >= 0}
            negative={performance.totalGain < 0}
          />

          <StatCard
            title="Buying Power"
            value={money(performance.buyingPower)}
            icon={<AccountBalanceIcon />}
            subtitle="Trading capacity"
          />

          <StatCard
            title="Invested Value"
            value={money(performance.totalHoldingsValue)}
            icon={<ShowChartIcon />}
            subtitle={`${holdings.length} holding${holdings.length === 1 ? '' : 's'}`}
          />
        </Box>

        {/* ACCOUNT OVERVIEW */}

        <Card elevation={0} sx={{ ...panelSx, mb: 2.5 }}>
          <CardContent sx={{ p: { xs: 2.2, md: 3 } }}>
            <SectionTitle
              title="Account Overview"
              subtitle="Your current financial summary"
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2,1fr)',
                  sm: 'repeat(3,1fr)',
                  lg: 'repeat(5,1fr)',
                },
                gap: 1.5,
              }}
            >
              <MiniFinancial
                title="Deposits"
                value={money(performance.deposit)}
              />
              <MiniFinancial
                title="Profits"
                value={money(performance.profits)}
              />
              <MiniFinancial
                title="Bonus"
                value={money(performance.bonus)}
              />
              <MiniFinancial
                title="Referral Bonus"
                value={money(performance.referrerBonus)}
              />
              <MiniFinancial
                title="Margin Available"
                value={money(performance.marginAvailable)}
              />
            </Box>
          </CardContent>
        </Card>

        {/* HOLDINGS AND ALLOCATION */}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: '1.55fr 1fr',
            },
            gap: 2,
            mb: 2.5,
            alignItems: 'stretch',
          }}
        >
          <Card elevation={0} sx={panelSx}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
              <SectionTitle
                title="My Holdings"
                subtitle="Your current investment positions"
                action={
                  <Button
                    endIcon={<ArrowForwardIcon />}
                    onClick={goPortfolio}
                    sx={{
                      color: GREEN,
                      fontSize: 12,
                      fontWeight: 800,
                      textTransform: 'none',
                    }}
                  >
                    View All
                  </Button>
                }
              />

              {loading ? (
                <Box sx={{ py: 5, textAlign: 'center' }}>
                  <CircularProgress sx={{ color: GREEN }} />
                </Box>
              ) : holdings.length === 0 ? (
                <Box sx={{ py: 5, textAlign: 'center' }}>
                  <PieChartIcon sx={{ fontSize: 42, color: '#B8C9BE' }} />
                  <Typography sx={{ mt: 1, color: TEXT, fontWeight: 800 }}>
                    No holdings yet
                  </Typography>
                  <Typography sx={{ mt: 0.5, color: MUTED, fontSize: 12 }}>
                    Your positions will appear here.
                  </Typography>
                </Box>
              ) : (
                <TableContainer sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {['Asset', 'Quantity', 'Value', 'P/L'].map((heading, index) => (
                          <TableCell
                            key={heading}
                            align={index === 0 ? 'left' : 'right'}
                            sx={{
                              color: MUTED,
                              fontSize: 10,
                              fontWeight: 900,
                              borderColor: BORDER,
                            }}
                          >
                            {heading}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {holdings.slice(0, 8).map((holding) => (
                        <TableRow key={holding.id || holding.symbol}>
                          <TableCell sx={{ ...cellSx, fontWeight: 900 }}>
                            {holding.symbol}
                          </TableCell>

                          <TableCell align="right" sx={cellSx}>
                            {number(Number(holding.quantity))}
                          </TableCell>

                          <TableCell
                            align="right"
                            sx={{ ...cellSx, fontWeight: 800 }}
                          >
                            {money(Number(holding.market_value))}
                          </TableCell>

                          <TableCell
                            align="right"
                            sx={{
                              ...cellSx,
                              fontWeight: 800,
                              color:
                                Number(holding.gain_loss) >= 0
                                  ? GREEN
                                  : '#D64B55',
                            }}
                          >
                            {money(Number(holding.gain_loss))}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>

          {/* ASSET ALLOCATION */}

          <Card elevation={0} sx={panelSx}>
            <CardContent sx={{ p: { xs: 2.2, md: 2.5 } }}>
              <SectionTitle
                title="Asset Allocation"
                subtitle="Distribution of invested assets"
              />

              {loading ? (
                <Box sx={{ py: 5, textAlign: 'center' }}>
                  <CircularProgress sx={{ color: GREEN }} />
                </Box>
              ) : allocation.length === 0 ? (
                <Box sx={{ py: 5, textAlign: 'center' }}>
                  <PieChartIcon sx={{ fontSize: 42, color: '#B8C9BE' }} />
                  <Typography sx={{ mt: 1, color: TEXT, fontWeight: 800 }}>
                    No allocation data
                  </Typography>
                  <Typography sx={{ mt: 0.5, color: MUTED, fontSize: 12 }}>
                    Your asset distribution will appear here.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2.2}>
                  {allocation.slice(0, 8).map((item) => (
                    <Box key={item.symbol}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        sx={{ mb: 0.8 }}
                      >
                        <Typography
                          sx={{ color: TEXT, fontSize: 12, fontWeight: 900 }}
                        >
                          {item.symbol}
                        </Typography>

                        <Typography sx={{ color: MUTED, fontSize: 11 }}>
                          {Number(item.percentage).toFixed(1)}%
                        </Typography>
                      </Stack>

                      <LinearProgress
                        variant="determinate"
                        value={Math.min(
                          100,
                          Math.max(0, Number(item.percentage) || 0),
                        )}
                        sx={{
                          height: 8,
                          borderRadius: 10,
                          background: '#EAF0EC',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 10,
                            background: GREEN,
                          },
                        }}
                      />

                      <Typography
                        sx={{ mt: 0.6, color: MUTED, fontSize: 10 }}
                      >
                        {money(Number(item.value))}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* MARKETS SHORTCUT */}

        <Card elevation={0} sx={{ ...panelSx, mb: 2.5 }}>
          <CardContent sx={{ p: { xs: 2.2, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2.5,
                    background: PALE_GREEN,
                    color: GREEN,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CandlestickChartIcon />
                </Box>

                <Box>
                  <Typography sx={{ color: TEXT, fontWeight: 900, fontSize: 17 }}>
                    Explore Global Markets
                  </Typography>
                  <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.3 }}>
                    Open your market workspace to view available instruments.
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={goMarket}
                sx={{
                  background: GREEN,
                  color: '#fff',
                  textTransform: 'none',
                  fontWeight: 900,
                  px: 2.5,
                  '&:hover': { background: DARK_GREEN },
                }}
              >
                Explore Markets
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {/* SUPPORT */}

        <Card
          elevation={0}
          sx={{
            ...panelSx,
            mb: 2.5,
            background: '#F0FAF4',
            borderColor: '#DDEDE2',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={2}
            >
              <Box>
                <Stack direction="row" spacing={1.2} alignItems="center">
                  <SupportAgentIcon sx={{ color: GREEN, fontSize: 29 }} />
                  <Typography sx={{ color: TEXT, fontSize: 20, fontWeight: 900 }}>
                    Need assistance?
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
                  Contact our support team for help with your account,
                  deposits, withdrawals or trading questions.
                </Typography>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.2}
                sx={{ width: { xs: '100%', md: 'auto' } }}
              >
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<ChatOutlinedIcon />}
                  onClick={goSupport}
                  sx={{
                    background: GREEN,
                    textTransform: 'none',
                    fontWeight: 900,
                    '&:hover': { background: DARK_GREEN },
                  }}
                >
                  Contact Support
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EmailOutlinedIcon />}
                  onClick={goSupport}
                  sx={{
                    color: DARK_GREEN,
                    borderColor: '#A9CEB6',
                    textTransform: 'none',
                    fontWeight: 800,
                  }}
                >
                  Email Support
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* QUICK ACCESS */}

        <SectionTitle
          title="Quick Access"
          subtitle="Shortcuts to your account services"
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              lg: 'repeat(4,1fr)',
            },
            gap: 2,
            mb: 2.5,
          }}
        >
          <QuickCard
            icon={<AccountBalanceWalletIcon />}
            title="Wallet"
            description="Manage your deposits, withdrawals and transfers."
            onClick={goWallet}
          />

          <QuickCard
            icon={<PieChartIcon />}
            title="My Portfolio"
            description="Review your holdings and investment positions."
            onClick={goPortfolio}
          />

          <QuickCard
            icon={<CandlestickChartIcon />}
            title="Markets"
            description="Explore available forex, indices and other instruments."
            onClick={goMarket}
          />

          <QuickCard
            icon={<ShowChartIcon />}
            title="Trading"
            description="Open your trading workspace and manage trades."
            onClick={goTrading}
          />
        </Box>

        {/* SECURITY */}

        <Card elevation={0} sx={panelSx}>
          <CardContent sx={{ p: { xs: 2.2, md: 3 } }}>
            <SectionTitle
              title="Account Security"
              subtitle="Important information about account access"
              action={
                <Button
                  onClick={() => navigateTo('/security')}
                  sx={{
                    color: GREEN,
                    fontSize: 12,
                    fontWeight: 800,
                    textTransform: 'none',
                  }}
                >
                  Security Settings
                </Button>
              }
            />

            <Divider sx={{ mb: 2, borderColor: BORDER }} />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(3,1fr)',
                },
                gap: 2,
              }}
            >
              {[
                {
                  icon: <VerifiedUserIcon />,
                  title: 'Authenticated Access',
                  text: 'Your dashboard uses your account login session.',
                },
                {
                  icon: <LockOutlinedIcon />,
                  title: 'Secure Access',
                  text: 'Account information is available through authenticated services.',
                },
                {
                  icon: <AccountBalanceWalletIcon />,
                  title: 'Financial Overview',
                  text: 'Your financial summary is retrieved from your account.',
                },
              ].map((item) => (
                <Stack
                  key={item.title}
                  direction="row"
                  spacing={1.3}
                  alignItems="flex-start"
                >
                  <Box sx={{ color: GREEN, display: 'flex', mt: 0.2 }}>
                    {item.icon}
                  </Box>
                  <Box>
                    <Typography sx={{ color: TEXT, fontSize: 12, fontWeight: 900 }}>
                      {item.title}
                    </Typography>
                    <Typography
                      sx={{
                        color: MUTED,
                        fontSize: 11,
                        lineHeight: 1.6,
                        mt: 0.4,
                      }}
                    >
                      {item.text}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* PROFILE DRAWER */}

      <Drawer
        anchor="right"
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '88vw', sm: 400 },
            maxWidth: 400,
            background: '#fff',
          },
        }}
      >
        <Box sx={{ p: 2.5, height: '100%', overflowY: 'auto' }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 3 }}
          >
            <Typography sx={{ color: TEXT, fontSize: 20, fontWeight: 900 }}>
              Account Profile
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
                color: '#fff',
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

          <ProfileItem
            title="Username"
            value={profile.username || 'Not available'}
          />

          <ProfileItem
            title="Available Balance"
            value={money(performance.availableBalance)}
          />

          <ProfileItem
            title="Portfolio Value"
            value={money(performance.totalValue)}
          />

          <Button
            fullWidth
            startIcon={<PersonOutlineIcon />}
            onClick={() => navigateTo('/profile')}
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
            startIcon={<SupportAgentIcon />}
            onClick={goSupport}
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
            startIcon={<LogoutIcon />}
            onClick={logout}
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
            background: '#fff',
          },
        }}
      >
        <Box sx={{ p: 2.5, height: '100%', overflowY: 'auto' }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography sx={{ color: TEXT, fontSize: 20, fontWeight: 900 }}>
                Notifications
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: 11, mt: 0.3 }}>
                {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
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
              <Typography sx={{ color: TEXT, fontWeight: 800, mt: 1 }}>
                No notifications yet
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: 12, mt: 0.5 }}>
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
                    background: notification.is_read ? '#fff' : '#F0FAF4',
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
