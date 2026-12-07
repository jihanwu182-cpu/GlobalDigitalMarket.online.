
import React, { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import PublicIcon from '@mui/icons-material/Public';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SpeedIcon from '@mui/icons-material/Speed';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CandlestickChartIcon from '@mui/icons-material/CandlestickChart';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import BusinessIcon from '@mui/icons-material/Business';
import LanguageIcon from '@mui/icons-material/Language';
import SecurityIcon from '@mui/icons-material/Security';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import InsightsIcon from '@mui/icons-material/Insights';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import logo from '../GlobalDigitalMarket-logo-clean.png';

/* ============================================================
   TYPES
============================================================ */

interface PublicTestimonial {
  id: number;
  name: string;
  country: string;
  rating: number;
  testimonial: string;
  photoUrl?: string;
  status: 'PUBLISHED' | 'DRAFT';
}

interface MarketItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  positive: boolean;
}

interface CompanyCardProps {
  icon: React.ReactNode;
  title: string;
  text: string;
}

interface BenefitProps {
  icon: React.ReactNode;
  title: string;
  text: string;
}

/* ============================================================
   CONSTANTS
============================================================ */

const SUPPORT_EMAIL = 'support@globaldigitalmarket.online';

const NAVY = '#071329';
const DEEP_NAVY = '#020817';
const BLUE = '#1768FF';
const LIGHT_BLUE = '#168FFF';
const GOLD = '#D4A646';
const MUTED = '#9AABC8';
const WHITE = '#FFFFFF';

const defaultMarkets: MarketItem[] = [
  {
    symbol: 'EUR/USD',
    name: 'Euro / U.S. Dollar',
    price: '1.08472',
    change: '+0.30%',
    positive: true,
  },
  {
    symbol: 'GBP/USD',
    name: 'British Pound / U.S. Dollar',
    price: '1.26543',
    change: '+0.22%',
    positive: true,
  },
  {
    symbol: 'XAU/USD',
    name: 'Gold / U.S. Dollar',
    price: '2,385.52',
    change: '+0.41%',
    positive: true,
  },
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin / U.S. Dollar',
    price: '67,942.21',
    change: '+1.12%',
    positive: true,
  },
];

/* ============================================================
   GLOBAL STYLES
============================================================ */

const pageBackground = {
  background: DEEP_NAVY,
  color: WHITE,
};

const primaryButtonSx = {
  background: `linear-gradient(135deg, ${BLUE}, ${LIGHT_BLUE})`,
  color: WHITE,
  textTransform: 'none',
  fontWeight: 800,
  borderRadius: 2,
  px: 2.8,
  py: 1.35,
  boxShadow: '0 8px 24px rgba(23,104,255,0.20)',
  '&:hover': {
    background: 'linear-gradient(135deg,#1054d9,#0878dc)',
    boxShadow: '0 10px 28px rgba(23,104,255,0.28)',
  },
};

const outlineButtonSx = {
  color: WHITE,
  borderColor: 'rgba(255,255,255,0.28)',
  textTransform: 'none',
  fontWeight: 700,
  borderRadius: 2,
  px: 2.8,
  py: 1.35,
  '&:hover': {
    borderColor: 'rgba(92,180,255,0.8)',
    background: 'rgba(255,255,255,0.05)',
  },
};

/* ============================================================
   COMPANY LOGO
============================================================ */

const CompanyLogo: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => (
  <Box
    component="img"
    src={logo}
    alt="Global Digital Market"
    sx={{
      width: compact ? 150 : 185,
      height: compact ? 65 : 76,
      objectFit: 'contain',
      display: 'block',
    }}
  />
);

/* ============================================================
   SECTION HEADING
============================================================ */

const SectionHeading: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  light?: boolean;
}> = ({ eyebrow, title, description, light = true }) => (
  <Box sx={{ maxWidth: 760, mb: 4 }}>
    <Typography
      sx={{
        color: '#55A8FF',
        fontSize: 10,
        fontWeight: 900,
        letterSpacing: 2,
        mb: 1.5,
      }}
    >
      {eyebrow}
    </Typography>

    <Typography
      component="h2"
      sx={{
        color: light ? WHITE : NAVY,
        fontSize: { xs: 29, md: 42 },
        fontWeight: 900,
        letterSpacing: -1.2,
        lineHeight: 1.13,
      }}
    >
      {title}
    </Typography>

    {description && (
      <Typography
        sx={{
          color: light ? '#A6B6D2' : '#66738A',
          fontSize: 14,
          lineHeight: 1.9,
          mt: 1.6,
          maxWidth: 690,
        }}
      >
        {description}
      </Typography>
    )}
  </Box>
);

/* ============================================================
   MARKET TICKER
============================================================ */

const MarketTicker: React.FC<{
  markets: MarketItem[];
  illustrative: boolean;
}> = ({ markets, illustrative }) => {
  const tickerItems = [...markets, ...markets];

  return (
    <Box
      sx={{
        overflow: 'hidden',
        background: '#06142D',
        borderTop: '1px solid rgba(91,149,255,0.12)',
        borderBottom: '1px solid rgba(91,149,255,0.12)',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          minHeight: 43,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2,
            height: 43,
            display: 'flex',
            alignItems: 'center',
            background: '#0C2851',
            flexShrink: 0,
            zIndex: 2,
          }}
        >
          <Typography
            sx={{
              color: '#70DFFF',
              fontSize: 9,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            MARKET WATCH
          </Typography>
        </Box>

        <Box sx={{ overflow: 'hidden', flex: 1 }}>
          <Box
            sx={{
              display: 'flex',
              width: 'max-content',
              animation: 'globalMarketTicker 35s linear infinite',
              '@keyframes globalMarketTicker': {
                from: { transform: 'translateX(0)' },
                to: { transform: 'translateX(-50%)' },
              },
              '&:hover': {
                animationPlayState: 'paused',
              },
            }}
          >
            {tickerItems.map((market, index) => (
              <Stack
                key={`${market.symbol}-${index}`}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  minWidth: { xs: 205, sm: 245 },
                  px: 2,
                  py: 1,
                  borderRight: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <Typography
                  sx={{
                    color: '#65DFFF',
                    fontSize: 10,
                    fontWeight: 900,
                  }}
                >
                  {market.symbol}
                </Typography>

                <Typography
                  sx={{
                    color: WHITE,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {market.price}
                </Typography>

                <Typography
                  sx={{
                    color: market.positive ? '#48D99A' : '#FF7188',
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  {market.change}
                </Typography>
              </Stack>
            ))}
          </Box>
        </Box>
      </Stack>

      {illustrative && (
        <Typography
          sx={{
            px: 2,
            py: 0.5,
            fontSize: 9,
            color: '#8398BC',
            textAlign: 'right',
            background: '#041027',
          }}
        >
          Illustrative market values — not live trading quotes.
        </Typography>
      )}
    </Box>
  );
};

/* ============================================================
   MARKET CARD
============================================================ */

const MarketCard: React.FC<{ market: MarketItem }> = ({ market }) => (
  <Card
    elevation={0}
    sx={{
      borderRadius: 2.5,
      p: 1.7,
      color: WHITE,
      background: 'rgba(9,25,58,0.94)',
      border: '1px solid rgba(91,149,255,0.18)',
      minWidth: 0,
    }}
  >
    <Typography
      sx={{
        color: '#67DFFF',
        fontSize: 11,
        fontWeight: 900,
      }}
    >
      {market.symbol}
    </Typography>

    <Typography
      sx={{
        color: '#879ABD',
        fontSize: 9,
        mt: 0.5,
      }}
    >
      {market.name}
    </Typography>

    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      spacing={1}
      sx={{ mt: 1.4 }}
    >
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 900,
          overflowWrap: 'anywhere',
        }}
      >
        {market.price}
      </Typography>

      <Typography
        sx={{
          color: market.positive ? '#48D99A' : '#FF7188',
          fontSize: 10,
          fontWeight: 900,
        }}
      >
        {market.change}
      </Typography>
    </Stack>
  </Card>
);

/* ============================================================
   ILLUSTRATIVE CHART
============================================================ */

const TradingChart: React.FC = () => {
  const points = [
    [0, 210], [18, 192], [35, 198], [52, 170],
    [69, 180], [86, 158], [103, 172], [120, 145],
    [137, 155], [154, 136], [171, 151], [188, 124],
    [205, 142], [222, 118], [239, 132], [256, 108],
    [273, 116], [290, 92], [307, 105], [324, 80],
    [341, 95], [358, 68], [375, 82], [392, 54],
    [409, 70], [426, 48], [443, 64], [460, 42],
  ];

  const linePoints = points.map(([x, y]) => `${x},${y}`).join(' ');
  const areaPoints = `0,230 ${linePoints} 460,230`;

  return (
    <Box
      sx={{
        width: '100%',
        height: { xs: 205, md: 285 },
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 2.5,
        background: 'rgba(2,11,32,0.55)',
        border: '1px solid rgba(105,145,230,0.15)',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(105,145,230,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(105,145,230,0.08) 1px, transparent 1px)',
          backgroundSize: '100% 45px, 70px 100%',
        }}
      />

      <svg
        viewBox="0 0 460 250"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 15,
          width: '100%',
          height: 'calc(100% - 35px)',
        }}
      >
        <defs>
          <linearGradient
            id="chartAreaHome"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#168FFF" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#168FFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <polygon points={areaPoints} fill="url(#chartAreaHome)" />

        <polyline
          points={linePoints}
          fill="none"
          stroke="#39B6FF"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <Box
        sx={{
          position: 'absolute',
          right: 12,
          top: '37%',
          px: 1,
          py: 0.5,
          borderRadius: 1,
          background: '#168F70',
          color: WHITE,
          fontSize: 10,
          fontWeight: 900,
        }}
      >
        Illustrative
      </Box>

      <Box
        sx={{
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 8,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {['06:00', '09:00', '12:00', '15:00', '18:00'].map((time) => (
          <Typography
            key={time}
            sx={{ fontSize: 9, color: '#7187B2' }}
          >
            {time}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

/* ============================================================
   BENEFIT
============================================================ */

const Benefit: React.FC<BenefitProps> = ({ icon, title, text }) => (
  <Box
    sx={{
      textAlign: 'center',
      px: 2,
      py: 3,
    }}
  >
    <Box
      sx={{
        width: 54,
        height: 54,
        borderRadius: 2.5,
        background: '#EEF4FF',
        color: BLUE,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mx: 'auto',
        mb: 1.8,
      }}
    >
      {icon}
    </Box>

    <Typography
      sx={{
        color: NAVY,
        fontWeight: 900,
        fontSize: 14,
      }}
    >
      {title}
    </Typography>

    <Typography
      sx={{
        color: '#66738A',
        fontSize: 11,
        lineHeight: 1.8,
        mt: 0.9,
      }}
    >
      {text}
    </Typography>
  </Box>
);

/* ============================================================
   COMPANY CARD
============================================================ */

const CompanyCard: React.FC<CompanyCardProps> = ({
  icon,
  title,
  text,
}) => (
  <Card
    elevation={0}
    sx={{
      p: 3,
      height: '100%',
      borderRadius: 3,
      background: '#FFFFFF',
      border: '1px solid #E5EAF2',
      transition: 'all 0.25s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 15px 35px rgba(7,19,49,0.08)',
        borderColor: '#C7D9F8',
      },
    }}
  >
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: 2,
        color: BLUE,
        background: '#EEF4FF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2,
      }}
    >
      {icon}
    </Box>

    <Typography
      sx={{
        fontSize: 17,
        fontWeight: 900,
        color: NAVY,
      }}
    >
      {title}
    </Typography>

    <Typography
      sx={{
        color: '#68758E',
        fontSize: 12,
        lineHeight: 1.85,
        mt: 1.2,
      }}
    >
      {text}
    </Typography>
  </Card>
);

/* ============================================================
   FOOTER COLUMN
============================================================ */

const FooterColumn: React.FC<{
  title: string;
  items: string[];
}> = ({ title, items }) => (
  <Box>
    <Typography
      sx={{
        fontSize: 12,
        fontWeight: 900,
        mb: 1.8,
        color: WHITE,
      }}
    >
      {title}
    </Typography>

    {items.map((item) => (
      <Typography
        key={item}
        sx={{
          color: '#8294B8',
          fontSize: 11,
          mb: 1.2,
          lineHeight: 1.5,
        }}
      >
        {item}
      </Typography>
    ))}
  </Box>
);

/* ============================================================
   TESTIMONIAL CARD
============================================================ */

const TestimonialCard: React.FC<{
  testimonial: PublicTestimonial;
}> = ({ testimonial }) => {
  const rating = Math.max(
    0,
    Math.min(5, Number(testimonial.rating) || 0)
  );

  return (
    <Card
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        borderRadius: 3,
        background: WHITE,
        border: '1px solid #E4EAF2',
        boxShadow: '0 8px 25px rgba(7,19,49,0.045)',
      }}
    >
      <Typography
        sx={{
          color: GOLD,
          fontSize: 17,
          letterSpacing: 2,
        }}
      >
        {'★'.repeat(rating)}
        {'☆'.repeat(5 - rating)}
      </Typography>

      <Typography
        sx={{
          color: '#53627A',
          fontSize: 13,
          lineHeight: 1.9,
          mt: 2,
          minHeight: 90,
          overflowWrap: 'anywhere',
        }}
      >
        “{testimonial.testimonial}”
      </Typography>

      <Divider sx={{ my: 2 }} />

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Avatar
          src={testimonial.photoUrl || undefined}
          alt={testimonial.name}
          sx={{
            width: 42,
            height: 42,
            background: '#EAF1FF',
            color: BLUE,
            fontWeight: 900,
          }}
        >
          {testimonial.name?.charAt(0)?.toUpperCase() || 'C'}
        </Avatar>

        <Box>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 900,
              color: NAVY,
            }}
          >
            {testimonial.name}
          </Typography>

          <Typography
            sx={{
              fontSize: 10,
              color: '#8995A9',
            }}
          >
            {testimonial.country}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
};

/* ============================================================
   HOME PAGE
============================================================ */

const Home: React.FC = () => {
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [markets, setMarkets] = useState<MarketItem[]>(defaultMarkets);
  const [marketIsLive, setMarketIsLive] = useState(false);
  const [marketNotice, setMarketNotice] = useState('');
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([]);

  /* ==========================================================
     LOAD PUBLIC MARKET DATA
  ========================================================== */

  useEffect(() => {
    let active = true;

    const loadMarkets = async () => {
      try {
        const response = await apiClient.get('/public/market-summary');

        if (!active) return;

        const incomingMarkets = response.data?.markets;

        if (Array.isArray(incomingMarkets) && incomingMarkets.length > 0) {
          setMarkets(incomingMarkets);
          setMarketIsLive(true);
        }
      } catch (error) {
        console.error('Failed to load public market data:', error);
      }
    };

    loadMarkets();

    return () => {
      active = false;
    };
  }, []);

  /* ==========================================================
     LOAD PUBLISHED TESTIMONIALS
  ========================================================== */

  useEffect(() => {
    let active = true;

    const loadTestimonials = async () => {
      try {
        const response = await apiClient.get('/testimonials');

        if (!active) return;

        const data = response.data?.testimonials || response.data || [];

        if (Array.isArray(data)) {
          setTestimonials(
            data.filter(
              (item: PublicTestimonial) =>
                item.status === 'PUBLISHED' &&
                Boolean(item.testimonial?.trim())
            )
          );
        }
      } catch (error) {
        console.error('Failed to load testimonials:', error);
      }
    };

    loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  /* ==========================================================
     MARKET NOTICE
  ========================================================== */

  useEffect(() => {
    if (!marketIsLive) return;

    setMarketNotice('Market information successfully refreshed.');

    const timer = window.setTimeout(() => {
      setMarketNotice('');
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [marketIsLive]);

  /* ==========================================================
     NAVIGATION HELPERS
  ========================================================== */

  const closeMenu = () => setMobileMenu(false);

  const goLogin = () => {
    closeMenu();
    navigate('/login');
  };

  const goRegister = () => {
    closeMenu();
    navigate('/register');
  };

  const goMarkets = () => {
    closeMenu();
    navigate('/market');
  };

  const goTrading = () => {
    closeMenu();
    navigate('/trading');
  };

  const goSupport = () => {
    closeMenu();
    navigate('/support');
  };

  const goCompany = () => {
    closeMenu();
    navigate('/company');
  };

  const openEmail = () => {
    window.location.href =
      `mailto:${SUPPORT_EMAIL}?subject=Global Digital Market Support`;
  };

  const scrollToSection = (id: string) => {
    closeMenu();

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const displayedMarkets = useMemo(
    () => markets.slice(0, 4),
    [markets]
  );

  /* ==========================================================
     NAVIGATION LINKS
  ========================================================== */

  const navLinks = [
    { label: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { label: 'Markets', action: goMarkets },
    { label: 'Trading', action: goTrading },
    { label: 'About Us', action: () => scrollToSection('about') },
    { label: 'Company', action: goCompany },
    { label: 'Education', action: () => scrollToSection('education') },
    { label: 'Contact', action: () => scrollToSection('contact') },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: DEEP_NAVY,
        color: WHITE,
        overflowX: 'hidden',
      }}
    >
      {/* ====================================================
          NAVIGATION
      ==================================================== */}

      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(2,8,23,0.96)',
          backdropFilter: 'blur(18px)',
          borderBottom: '1px solid rgba(112,145,220,0.14)',
        }}
      >
        <Container
          maxWidth="xl"
          sx={{
            minHeight: 76,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            sx={{ cursor: 'pointer' }}
          >
            <CompanyLogo />
          </Box>

          <Stack
            direction="row"
            spacing={2.3}
            alignItems="center"
            sx={{
              display: { xs: 'none', lg: 'flex' },
            }}
          >
            {navLinks.map((link) => (
              <Button
                key={link.label}
                onClick={link.action}
                sx={{
                  color: '#B9C7E8',
                  textTransform: 'none',
                  fontSize: 12,
                  minWidth: 0,
                  px: 0,
                  fontWeight: 650,
                  '&:hover': {
                    color: '#62B7FF',
                    background: 'transparent',
                  },
                }}
              >
                {link.label}
              </Button>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              onClick={goLogin}
              variant="outlined"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                ...outlineButtonSx,
                py: 0.9,
                px: 2,
              }}
            >
              Login
            </Button>

            <Button
              onClick={goRegister}
              variant="contained"
              sx={{
                ...primaryButtonSx,
                py: 1,
                px: 2,
                fontSize: 12,
              }}
            >
              Open Account
            </Button>

            <IconButton
              onClick={() => setMobileMenu(!mobileMenu)}
              sx={{
                display: { xs: 'flex', lg: 'none' },
                color: WHITE,
              }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenu ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
          </Stack>
        </Container>

        {/* MOBILE NAVIGATION */}

        {mobileMenu && (
          <Box
            sx={{
              display: { xs: 'block', lg: 'none' },
              px: 2,
              pb: 2,
              background: '#030A20',
              borderTop: '1px solid rgba(255,255,255,0.07)',
            }}
          >
            {navLinks.map((link) => (
              <Button
                key={link.label}
                fullWidth
                onClick={link.action}
                sx={{
                  justifyContent: 'flex-start',
                  color: WHITE,
                  textTransform: 'none',
                  py: 1.25,
                  '&:hover': {
                    background: 'rgba(255,255,255,0.06)',
                    color: '#65B7FF',
                  },
                }}
              >
                {link.label}
              </Button>
            ))}

            <Button
              fullWidth
              onClick={goLogin}
              sx={{
                justifyContent: 'flex-start',
                color: '#8FB8FF',
                textTransform: 'none',
                py: 1.25,
              }}
            >
              Login
            </Button>
          </Box>
        )}
      </Box>

      {/* ====================================================
          MARKET TICKER
      ==================================================== */}

      <MarketTicker
        markets={markets}
        illustrative={!marketIsLive}
      />

      {/* ====================================================
          HERO SECTION
      ==================================================== */}

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 80% 20%, rgba(25,105,255,0.32), transparent 30%), radial-gradient(circle at 15% 25%, rgba(0,183,255,0.13), transparent 30%), linear-gradient(135deg,#010716 0%,#031331 50%,#061B45 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            backgroundImage:
              'linear-gradient(90deg,rgba(1,7,22,0.97) 0%,rgba(1,12,35,0.88) 45%,rgba(1,10,28,0.45) 100%),url("/global-market-hero.png.PNG")',
            backgroundSize: { xs: 'auto 100%', md: 'cover' },
            backgroundPosition: { xs: '75% center', md: 'center' },
            backgroundRepeat: 'no-repeat',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            width: { xs: 330, md: 620 },
            height: { xs: 330, md: 620 },
            right: { xs: '-190px', md: '-220px' },
            top: { xs: '120px', md: '35px' },
            borderRadius: '50%',
            border: '1px solid rgba(91,160,255,0.12)',
            boxShadow:
              '0 0 80px rgba(30,115,255,0.08),inset 0 0 80px rgba(30,115,255,0.05)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container
          maxWidth="xl"
          sx={{
            position: 'relative',
            zIndex: 1,
            py: { xs: 6, md: 10 },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: '0.95fr 1.05fr',
              },
              gap: { xs: 5, lg: 6 },
              alignItems: 'center',
            }}
          >
            {/* HERO COPY */}

            <Box>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography
                  sx={{
                    color: GOLD,
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 2,
                  }}
                >
                  EST. 2018
                </Typography>

                <Box
                  sx={{
                    width: 34,
                    height: 1,
                    background:
                      'linear-gradient(90deg,#D4A646,rgba(212,166,70,0))',
                  }}
                />
              </Stack>

              <Chip
                icon={<TrendingUpIcon />}
                label="GLOBAL FINANCIAL MARKETS"
                size="small"
                sx={{
                  mb: 2.5,
                  color: '#74E5FF',
                  background: 'rgba(35,135,255,0.12)',
                  border: '1px solid rgba(92,232,255,0.20)',
                  fontWeight: 900,
                  fontSize: 10,
                  '& .MuiChip-icon': {
                    color: '#74E5FF',
                  },
                }}
              />

              <Typography
                component="h1"
                sx={{
                  fontSize: {
                    xs: 39,
                    sm: 51,
                    md: 62,
                    xl: 70,
                  },
                  lineHeight: 1.04,
                  fontWeight: 950,
                  letterSpacing: -2.5,
                  maxWidth: 680,
                }}
              >
                A Smarter Way to
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    color: '#69B9FF',
                  }}
                >
                  Access Global Markets.
                </Box>
              </Typography>

              <Typography
                sx={{
                  mt: 2.8,
                  color: '#C0CCE1',
                  fontSize: { xs: 14, md: 16 },
                  lineHeight: 1.9,
                  maxWidth: 600,
                }}
              >
                GlobalDigitalMarket.online provides access to
                global financial markets through contracts for
                difference (CFDs) on forex, indices, commodities
                and shares.
              </Typography>

              <Typography
                sx={{
                  mt: 1.6,
                  color: '#A9B9D4',
                  fontSize: 13,
                  lineHeight: 1.9,
                  maxWidth: 600,
                }}
              >
                Our platform is designed around a straightforward
                principle: give clients a clear digital environment
                where they can explore market information, manage
                their trading activities and access helpful support
                without unnecessary complexity.
              </Typography>

              <Typography
                sx={{
                  mt: 1.6,
                  color: '#A9B9D4',
                  fontSize: 13,
                  lineHeight: 1.9,
                  maxWidth: 600,
                }}
              >
                We believe a professional trading experience
                should bring together accessible technology,
                useful educational resources, transparent
                communication and responsive customer service.
                Our focus is on building a platform that supports
                informed decisions and long-term client
                relationships.
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ mt: 3.5 }}
              >
                <Button
                  variant="contained"
                  onClick={goRegister}
                  endIcon={<ArrowForwardIcon />}
                  sx={primaryButtonSx}
                >
                  Open a Live Account
                </Button>

                <Button
                  variant="outlined"
                  onClick={goTrading}
                  endIcon={<ArrowForwardIcon />}
                  sx={outlineButtonSx}
                >
                  Explore Trading
                </Button>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 3 }}
              >
                <ShieldOutlinedIcon
                  sx={{ color: '#64E8A3', fontSize: 19 }}
                />

                <Typography
                  sx={{
                    color: '#B7C4DF',
                    fontSize: 11,
                  }}
                >
                  Security-focused account infrastructure
                </Typography>
              </Stack>
            </Box>

            {/* MARKET TERMINAL */}

            <Box>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 4,
                  p: { xs: 1.2, md: 2 },
                  background:
                    'linear-gradient(145deg,rgba(10,28,67,0.98),rgba(3,12,33,0.98))',
                  border: '1px solid rgba(95,154,255,0.24)',
                  boxShadow: '0 25px 80px rgba(0,0,0,0.40)',
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ px: 1, py: 1.3 }}
                >
                  <Stack direction="row" spacing={1.3} alignItems="center">
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255,255,255,0.07)',
                      }}
                    >
                      <CandlestickChartIcon
                        sx={{ color: '#7EA9FF', fontSize: 25 }}
                      />
                    </Box>

                    <Box>
                      <Typography
                        sx={{
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        Market Overview
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 10,
                          color: '#8197C1',
                        }}
                      >
                        Global market information
                      </Typography>
                    </Box>
                  </Stack>

                  <Chip
                    size="small"
                    label={marketIsLive ? 'API DATA' : 'ILLUSTRATIVE'}
                    sx={{
                      color: marketIsLive ? '#55E4A0' : '#F0C978',
                      background: 'rgba(255,255,255,0.06)',
                      fontSize: 9,
                      fontWeight: 900,
                    }}
                  />
                </Stack>

                <Divider
                  sx={{
                    borderColor: 'rgba(255,255,255,0.08)',
                    my: 1,
                  }}
                />

                <Box sx={{ px: 1, py: 1 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: '#7F95BD',
                          fontWeight: 700,
                        }}
                      >
                        MARKET SNAPSHOT
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 20,
                          fontWeight: 950,
                          mt: 0.5,
                        }}
                      >
                        {displayedMarkets[0]?.symbol || 'EUR/USD'}
                      </Typography>
                    </Box>

                    <InsightsIcon
                      sx={{
                        fontSize: 28,
                        color: '#5CAFFF',
                      }}
                    />
                  </Stack>
                </Box>

                <Box sx={{ px: 1 }}>
                  <TradingChart />
                </Box>

                <Typography
                  sx={{
                    color: '#8499BD',
                    fontSize: 9,
                    mt: 1.2,
                    px: 1,
                  }}
                >
                  Illustrative chart design. It is not an executable
                  trading chart.
                </Typography>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'repeat(2,1fr)',
                      sm: 'repeat(4,1fr)',
                    },
                    gap: 1,
                    mt: 2,
                  }}
                >
                  {displayedMarkets.map((market) => (
                    <MarketCard
                      key={market.symbol}
                      market={market}
                    />
                  ))}
                </Box>

                <Button
                  fullWidth
                  onClick={goMarkets}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    mt: 2,
                    color: '#7CCBFF',
                    fontSize: 11,
                    fontWeight: 800,
                    textTransform: 'none',
                  }}
                >
                  Explore Market Information
                </Button>
              </Card>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ====================================================
          MARKET STATUS
      ==================================================== */}

      {marketNotice && (
        <Container maxWidth="xl" sx={{ mt: 2 }}>
          <Alert
            severity="success"
            sx={{
              background: 'rgba(22,120,255,0.08)',
              color: '#B6D2FF',
              border: '1px solid rgba(90,150,255,0.16)',
            }}
          >
            {marketNotice}
          </Alert>
        </Container>
      )}

      {/* ====================================================
          TRUST / SUPPORT STRIP
      ==================================================== */}

      <Box
        sx={{
          background: 'linear-gradient(135deg,#06204D,#071B42)',
          py: 3,
          borderTop: '1px solid rgba(100,150,255,0.12)',
          borderBottom: '1px solid rgba(100,150,255,0.12)',
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
            spacing={2}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(92,232,255,0.10)',
                }}
              >
                <SupportAgentIcon
                  sx={{ color: '#5CE8FF', fontSize: 27 }}
                />
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  Support When You Need It
                </Typography>

                <Typography
                  sx={{
                    color: '#9AAFD6',
                    fontSize: 11,
                    mt: 0.4,
                  }}
                >
                  Contact our team for account and platform assistance.
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              <Button
                onClick={goSupport}
                variant="contained"
                startIcon={<SupportAgentIcon />}
                sx={primaryButtonSx}
              >
                Live Chat Support
              </Button>

              <Button
                onClick={openEmail}
                variant="outlined"
                startIcon={<EmailOutlinedIcon />}
                sx={outlineButtonSx}
              >
                Email Support
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* ====================================================
          BENEFITS
      ==================================================== */}

      <Box
        id="education"
        sx={{
          background: WHITE,
          color: NAVY,
          scrollMarginTop: '90px',
        }}
      >
        <Container maxWidth="xl" sx={{ py: 2 }}>
          <Box
            sx={{
              textAlign: 'center',
              maxWidth: 750,
              mx: 'auto',
              pt: 3,
            }}
          >
            <Typography
              sx={{
                color: BLUE,
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              THE GDM EXPERIENCE
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 27, md: 36 },
                fontWeight: 950,
                mt: 1,
                letterSpacing: -0.8,
              }}
            >
              A Platform Built Around Your Trading Journey
            </Typography>

            <Typography
              sx={{
                color: '#6B7890',
                fontSize: 13,
                lineHeight: 1.8,
                mt: 1.3,
              }}
            >
              Discover the tools, information and support
              designed to make your experience clearer and
              more organised.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(5,1fr)',
              },
              mt: 2,
            }}
          >
            <Benefit
              icon={<SecurityIcon sx={{ fontSize: 28 }} />}
              title="Security Focus"
              text="Security-conscious systems and account access designed to protect your platform experience."
            />

            <Benefit
              icon={<SpeedIcon sx={{ fontSize: 28 }} />}
              title="Modern Technology"
              text="A digital platform designed to support accessible and efficient account management."
            />

            <Benefit
              icon={<PublicIcon sx={{ fontSize: 28 }} />}
              title="Global Markets"
              text="Explore market information across forex, indices, commodities and shares."
            />

            <Benefit
              icon={<SupportAgentIcon sx={{ fontSize: 28 }} />}
              title="Client Support"
              text="Access assistance through available customer support channels."
            />

            <Benefit
              icon={<SchoolOutlinedIcon sx={{ fontSize: 28 }} />}
              title="Market Education"
              text="Build your understanding of market concepts and trading risk."
            />
          </Box>
        </Container>
      </Box>

      {/* ====================================================
          ABOUT US
      ==================================================== */}

      <Box
        id="about"
        sx={{
          background: 'linear-gradient(180deg,#020817,#04112B)',
          scrollMarginTop: '90px',
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ py: { xs: 6, md: 9 } }}
        >
          <SectionHeading
            eyebrow="ABOUT GLOBAL DIGITAL MARKET"
            title="A Digital Market Experience With a Clear Purpose."
            description="GlobalDigitalMarket.online is built around the idea that accessing financial markets should be supported by clear information, useful technology and dependable client service."
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: '1.1fr 0.9fr',
              },
              gap: 5,
              alignItems: 'start',
            }}
          >
            <Box>
              <Typography
                sx={{
                  color: '#B0BFDA',
                  fontSize: 14,
                  lineHeight: 2,
                  mb: 2,
                }}
              >
                We provide access to global financial markets
                through contracts for difference (CFDs) on
                selected asset classes, including forex,
                indices, commodities and shares.
              </Typography>

              <Typography
                sx={{
                  color: '#B0BFDA',
                  fontSize: 14,
                  lineHeight: 2,
                  mb: 2,
                }}
              >
                We understand that every client approaches
                financial markets with different goals,
                experience levels and expectations. Our aim is
                to provide a structured digital environment
                where clients can explore available information,
                manage their accounts and find the support
                they need.
              </Typography>

              <Typography
                sx={{
                  color: '#B0BFDA',
                  fontSize: 14,
                  lineHeight: 2,
                }}
              >
                We place importance on communication,
                platform development and educational
                resources. We believe that a better client
                experience begins with making essential
                information easier to find and understand.
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ mt: 3 }}
              >
                <Button
                  onClick={goCompany}
                  endIcon={<ArrowForwardIcon />}
                  sx={primaryButtonSx}
                >
                  Discover Our Company
                </Button>

                <Button
                  onClick={goSupport}
                  startIcon={<SupportAgentIcon />}
                  variant="outlined"
                  sx={outlineButtonSx}
                >
                  Contact Us
                </Button>
              </Stack>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 1.5,
              }}
            >
              {[
                {
                  icon: <InsightsIcon />,
                  title: 'Market Access',
                  text: 'Explore multiple market categories.',
                },
                {
                  icon: <VerifiedUserOutlinedIcon />,
                  title: 'Account Focus',
                  text: 'A structured digital account experience.',
                },
                {
                  icon: <MenuBookOutlinedIcon />,
                  title: 'Education',
                  text: 'Resources to support market understanding.',
                },
                {
                  icon: <SupportAgentIcon />,
                  title: 'Assistance',
                  text: 'Customer support through available channels.',
                },
              ].map((item) => (
                <Box
                  key={item.title}
                  sx={{
                    p: 2.3,
                    minHeight: 150,
                    borderRadius: 3,
                    border: '1px solid rgba(117,157,225,0.17)',
                    background: 'rgba(13,34,75,0.60)',
                  }}
                >
                  <Box sx={{ color: '#68B8FF', mb: 1.5 }}>
                    {item.icon}
                  </Box>

                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 900,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 11,
                      color: '#9DADCA',
                      lineHeight: 1.7,
                      mt: 0.8,
                    }}
                  >
                    {item.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ====================================================
          COMPANY PROFILE
      ==================================================== */}

      <Box
        id="company"
        sx={{
          background: '#F7F9FD',
          color: NAVY,
          scrollMarginTop: '90px',
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ py: { xs: 6, md: 8 } }}
        >
          <SectionHeading
            eyebrow="COMPANY PROFILE"
            title="Our Approach to Financial Technology."
            description="Our work is guided by a commitment to platform development, accessible information and a client experience that values clarity."
            light={false}
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(3,1fr)',
              },
              gap: 2,
            }}
          >
            <CompanyCard
              icon={<BusinessIcon />}
              title="Our Mission"
              text="To provide a professional digital environment where clients can access market information, explore available financial instruments and manage their trading activities."
            />

            <CompanyCard
              icon={<LanguageIcon />}
              title="Global Perspective"
              text="We aim to make global market information more accessible through modern digital technology and a platform designed around an international audience."
            />

            <CompanyCard
              icon={<AccountBalanceWalletIcon />}
              title="Client Experience"
              text="We focus on account accessibility, clear communication, platform usability and responsive support throughout the client journey."
            />
          </Box>

          <Box
            sx={{
              mt: 3,
              p: { xs: 2.5, md: 3.5 },
              borderRadius: 3,
              background: WHITE,
              border: '1px solid #E4EAF2',
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: '1fr auto',
              },
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: NAVY,
                }}
              >
                Interested in learning more about GDM?
              </Typography>

              <Typography
                sx={{
                  color: '#69768E',
                  fontSize: 12,
                  lineHeight: 1.8,
                  mt: 0.8,
                }}
              >
                Explore our company information or contact
                our support team for assistance.
              </Typography>
            </Box>

            <Button
              onClick={goCompany}
              endIcon={<ArrowForwardIcon />}
              sx={primaryButtonSx}
            >
              View Company Profile
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ====================================================
          TESTIMONIALS
      ==================================================== */}

      <Box
        id="testimonials"
        sx={{
          background: 'linear-gradient(180deg,#FFFFFF,#F5F8FC)',
          color: NAVY,
          scrollMarginTop: '90px',
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ py: { xs: 6, md: 8 } }}
        >
          <Box
            sx={{
              textAlign: 'center',
              maxWidth: 760,
              mx: 'auto',
              mb: 4,
            }}
          >
            <Typography
              sx={{
                color: BLUE,
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 1.7,
              }}
            >
              CLIENT EXPERIENCE
            </Typography>

            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 29, md: 40 },
                fontWeight: 950,
                mt: 1.2,
                letterSpacing: -1,
              }}
            >
              Client Feedback
            </Typography>

            <Typography
              sx={{
                color: '#68758F',
                fontSize: 13,
                lineHeight: 1.8,
                mt: 1.5,
              }}
            >
              Read experiences shared by clients who have
              chosen to provide feedback about their
              interaction with Global Digital Market.
            </Typography>
          </Box>

          {testimonials.length > 0 ? (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'repeat(3,1fr)',
                  },
                  gap: 2,
                }}
              >
                {testimonials.slice(0, 6).map((testimonial) => (
                  <TestimonialCard
                    key={testimonial.id}
                    testimonial={testimonial}
                  />
                ))}
              </Box>

              <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Button
                  onClick={goCompany}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    color: BLUE,
                    fontWeight: 900,
                    textTransform: 'none',
                  }}
                >
                  View More Client Feedback
                </Button>
              </Box>
            </>
          ) : (
            <Box
              sx={{
                maxWidth: 650,
                mx: 'auto',
                p: 3.5,
                textAlign: 'center',
                borderRadius: 3,
                border: '1px solid #E4EAF2',
                background: WHITE,
              }}
            >
              <Typography
                sx={{
                  fontSize: 15,
                  fontWeight: 900,
                  color: NAVY,
                }}
              >
                Client experiences will appear here
              </Typography>

              <Typography
                sx={{
                  color: '#738098',
                  fontSize: 12,
                  lineHeight: 1.8,
                  mt: 1,
                }}
              >
                Published testimonials will be displayed
                when they become available.
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* ====================================================
          RISK DISCLOSURE
      ==================================================== */}

      <Box
        sx={{
          background: '#FFF9ED',
          color: '#47371A',
          borderTop: '1px solid #F1E3C5',
          borderBottom: '1px solid #F1E3C5',
        }}
      >
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', md: 'center' }}
          >
            <Box
              sx={{
                width: 43,
                height: 43,
                borderRadius: 2,
                flexShrink: 0,
                background: '#F5E7C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldOutlinedIcon sx={{ color: '#8B651F' }} />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 900,
                }}
              >
                Important Risk Disclosure
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  lineHeight: 1.8,
                  mt: 0.6,
                  color: '#66552F',
                }}
              >
                Contracts for difference (CFDs) are complex
                financial instruments and involve a high risk
                of losing money rapidly due to leverage.
                Trading may not be suitable for every
                investor. Before trading, understand how
                these products work, consider your financial
                circumstances and assess whether you can
                afford the risk of loss. Past performance
                does not guarantee future results.
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* ====================================================
          SUPPORT CTA
      ==================================================== */}

      <Box
        sx={{
          background:
            'radial-gradient(circle at 50% 0%,rgba(28,111,255,0.25),transparent 50%),linear-gradient(135deg,#062B6B,#084BB3,#061C4C)',
          py: { xs: 6, md: 8 },
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center' }}>
            <Box
              sx={{
                width: 62,
                height: 62,
                mx: 'auto',
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(92,232,255,0.12)',
                border: '1px solid rgba(92,232,255,0.20)',
              }}
            >
              <SupportAgentIcon
                sx={{
                  fontSize: 35,
                  color: '#5CE8FF',
                }}
              />
            </Box>

            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 29, md: 40 },
                fontWeight: 950,
                mt: 2,
              }}
            >
              We're Here to Help
            </Typography>

            <Typography
              sx={{
                color: '#C0D2F2',
                fontSize: 14,
                lineHeight: 1.9,
                mt: 1.5,
                maxWidth: 600,
                mx: 'auto',
              }}
            >
              Whether you have a question about your account,
              need help navigating the platform or want to
              learn more about our services, our support
              channels are available to assist you.
            </Typography>

            <Typography
              sx={{
                color: WHITE,
                fontSize: 14,
                fontWeight: 800,
                mt: 2.5,
              }}
            >
              {SUPPORT_EMAIL}
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="center"
              spacing={1.5}
              sx={{ mt: 3 }}
            >
              <Button
                onClick={goSupport}
                variant="contained"
                startIcon={<SupportAgentIcon />}
                sx={{
                  background: WHITE,
                  color: '#0750B9',
                  textTransform: 'none',
                  fontWeight: 900,
                  px: 3,
                  py: 1.3,
                  '&:hover': {
                    background: '#EAF2FF',
                  },
                }}
              >
                Start Live Chat
              </Button>

              <Button
                onClick={openEmail}
                variant="outlined"
                startIcon={<EmailOutlinedIcon />}
                sx={outlineButtonSx}
              >
                Email Support
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* ====================================================
          FOOTER
      ==================================================== */}

      <Box
        id="contact"
        sx={{
          background: '#020817',
          pt: 6,
          pb: 2,
          scrollMarginTop: '90px',
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '1.5fr repeat(2,1fr)',
                md: '1.5fr repeat(3,1fr)',
              },
              gap: 4,
            }}
          >
            <Box>
              <CompanyLogo />

              <Typography
                sx={{
                  color: '#899BBC',
                  fontSize: 11,
                  lineHeight: 1.9,
                  mt: 2,
                  maxWidth: 330,
                }}
              >
                GlobalDigitalMarket.online provides access
                to global financial markets through a
                modern digital environment for traders
                and investors.
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 2 }}
              >
                <PublicIcon
                  sx={{ fontSize: 15, color: '#62B7FF' }}
                />

                <Typography
                  sx={{
                    color: '#8294B8',
                    fontSize: 10,
                  }}
                >
                  Global financial market access
                </Typography>
              </Stack>
            </Box>

            <FooterColumn
              title="Markets"
              items={[
                'Forex',
                'Commodities',
                'Indices',
                'Shares',
                'Contracts for Difference',
              ]}
            />

            <FooterColumn
              title="Trading"
              items={[
                'Trading Platform',
                'Market Information',
                'Trading Tools',
                'Account Management',
                'Risk Management',
              ]}
            />

            <Box>
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 900,
                  mb: 1.8,
                }}
              >
                Support
              </Typography>

              <Button
                onClick={goSupport}
                startIcon={<SupportAgentIcon />}
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  color: '#8294B8',
                  textTransform: 'none',
                  fontSize: 11,
                  px: 0,
                  mb: 0.7,
                  '&:hover': {
                    color: '#5CE8FF',
                    background: 'transparent',
                  },
                }}
              >
                Live Chat Support
              </Button>

              <Button
                onClick={openEmail}
                startIcon={<EmailOutlinedIcon />}
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  color: '#8294B8',
                  textTransform: 'none',
                  fontSize: 11,
                  px: 0,
                  '&:hover': {
                    color: '#5CE8FF',
                    background: 'transparent',
                  },
                }}
              >
                Email Support
              </Button>

              <Typography
                sx={{
                  color: '#8294B8',
                  fontSize: 10,
                  mt: 1,
                  wordBreak: 'break-word',
                }}
              >
                {SUPPORT_EMAIL}
              </Typography>
            </Box>
          </Box>

          <Divider
            sx={{
              my: 3.5,
              borderColor: 'rgba(255,255,255,0.09)',
            }}
          />

          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={1.5}
          >
            <Typography
              sx={{
                color: '#65789F',
                fontSize: 10,
              }}
            >
              © {new Date().getFullYear()} Global Digital Market.
              All rights reserved.
            </Typography>

            <Typography
              sx={{
                color: '#65789F',
                fontSize: 10,
              }}
            >
              GlobalDigitalMarket.online
            </Typography>

            <Typography
              sx={{
                color: '#8295B8',
                fontSize: 10,
              }}
            >
              English
            </Typography>
          </Stack>

          <Typography
            sx={{
              color: '#596C91',
              fontSize: 9,
              lineHeight: 1.8,
              mt: 2,
              maxWidth: 1000,
            }}
          >
            Trading in leveraged products such as CFDs carries
            significant risk. Please review all applicable
            product information and risk disclosures before
            deciding whether to trade.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
