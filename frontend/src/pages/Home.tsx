
import React, { useEffect, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Drawer,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  TrendingUp,
  TrendingDown,
  ShowChart,
  Security,
  SupportAgent,
  Public,
  Speed,
  AccountBalanceWallet,
  ArrowForward,
  CheckCircle,
  Email,
  Phone,
  LocationOn,
  Facebook,
  LinkedIn,
  Instagram,
  X as XIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

/* --------------------------------------------------
   TYPES
-------------------------------------------------- */

interface MarketItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  category?: string;
}

interface PublicTestimonial {
  id?: string | number;
  name: string;
  role?: string;
  message: string;
  rating?: number;
  published?: boolean;
}

interface BenefitProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface CompanyCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

/* --------------------------------------------------
   CONSTANTS
-------------------------------------------------- */

const COLORS = {
  primary: "#102A43",
  secondary: "#087E8B",
  accent: "#00BFA6",
  dark: "#071B2C",
  text: "#334E68",
  muted: "#627D98",
  light: "#F4F8FB",
  white: "#FFFFFF",
  border: "#E2E8F0",
  green: "#16A36A",
  red: "#E05252",
};

const SUPPORT_EMAIL = "support@globaldigitalmarket.online";

const DEFAULT_MARKETS: MarketItem[] = [
  {
    symbol: "BTC/USD",
    name: "Bitcoin",
    price: 67450.25,
    change: 2.45,
    category: "Crypto",
  },
  {
    symbol: "ETH/USD",
    name: "Ethereum",
    price: 3520.8,
    change: 1.82,
    category: "Crypto",
  },
  {
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    price: 1.0845,
    change: -0.24,
    category: "Forex",
  },
  {
    symbol: "GBP/USD",
    name: "British Pound / US Dollar",
    price: 1.2732,
    change: 0.38,
    category: "Forex",
  },
  {
    symbol: "GOLD",
    name: "Gold",
    price: 2325.4,
    change: 0.74,
    category: "Commodities",
  },
  {
    symbol: "NASDAQ",
    name: "NASDAQ 100",
    price: 18125.6,
    change: 1.12,
    category: "Indices",
  },
];

const DEFAULT_TESTIMONIALS: PublicTestimonial[] = [
  {
    id: 1,
    name: "James R.",
    role: "Platform user",
    message:
      "The platform has a clear layout and makes it easy to explore the markets and access the information I need.",
    rating: 5,
    published: true,
  },
  {
    id: 2,
    name: "Sarah M.",
    role: "Platform user",
    message:
      "I appreciate the straightforward navigation and the range of market information available in one place.",
    rating: 5,
    published: true,
  },
  {
    id: 3,
    name: "Daniel K.",
    role: "Platform user",
    message:
      "The website is easy to use, and finding the different platform sections is simple.",
    rating: 5,
    published: true,
  },
];

/* --------------------------------------------------
   REUSABLE COMPONENTS
-------------------------------------------------- */

const CompanyLogo = () => (
  <Stack direction="row" alignItems="center" spacing={1.2}>
    <Box
      sx={{
        width: 42,
        height: 42,
        borderRadius: 2,
        background: COLORS.accent,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: COLORS.dark,
      }}
    >
      <ShowChart sx={{ fontSize: 29 }} />
    </Box>

    <Box>
      <Typography
        sx={{
          fontWeight: 800,
          color: COLORS.white,
          fontSize: 17,
          lineHeight: 1.2,
        }}
      >
        GLOBAL DIGITAL
      </Typography>
      <Typography
        sx={{
          fontWeight: 700,
          color: COLORS.accent,
          fontSize: 12,
          letterSpacing: 3,
        }}
      >
        MARKET
      </Typography>
    </Box>
  </Stack>
);

const SectionHeading = ({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) => (
  <Box textAlign="center" maxWidth={750} mx="auto" mb={6}>
    {eyebrow && (
      <Typography
        sx={{
          color: COLORS.secondary,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: 2,
          fontSize: 12,
          mb: 1.5,
        }}
      >
        {eyebrow}
      </Typography>
    )}

    <Typography
      variant="h3"
      sx={{
        fontWeight: 800,
        color: COLORS.primary,
        fontSize: { xs: 29, md: 40 },
        lineHeight: 1.2,
        mb: 2,
      }}
    >
      {title}
    </Typography>

    {description && (
      <Typography
        sx={{
          color: COLORS.muted,
          fontSize: 16,
          lineHeight: 1.8,
        }}
      >
        {description}
      </Typography>
    )}
  </Box>
);

const MarketTicker = ({ markets }: { markets: MarketItem[] }) => (
  <Box
    sx={{
      background: COLORS.dark,
      overflow: "hidden",
      py: 2,
      borderTop: "1px solid rgba(255,255,255,0.1)",
    }}
  >
    <Container maxWidth="xl">
      <Stack
        direction="row"
        spacing={4}
        sx={{
          overflowX: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {markets.map((market) => (
          <Stack
            key={market.symbol}
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ flexShrink: 0 }}
          >
            <Typography
              sx={{ color: COLORS.white, fontWeight: 700, fontSize: 13 }}
            >
              {market.symbol}
            </Typography>

            <Typography
              sx={{ color: COLORS.white, fontWeight: 600, fontSize: 13 }}
            >
              {market.price.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}
            </Typography>

            <Typography
              sx={{
                color: market.change >= 0 ? "#42D6A4" : "#FF8585",
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              {market.change >= 0 ? "+" : ""}
              {market.change.toFixed(2)}%
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Container>
  </Box>
);

const MarketCard = ({ market }: { market: MarketItem }) => {
  const positive = market.change >= 0;

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3,
        transition: "all .25s ease",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 15px 35px rgba(16,42,67,0.08)",
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" mb={3}>
          <Box>
            <Typography
              sx={{ fontWeight: 800, color: COLORS.primary, fontSize: 17 }}
            >
              {market.symbol}
            </Typography>
            <Typography sx={{ color: COLORS.muted, fontSize: 12 }}>
              {market.name}
            </Typography>
          </Box>

          <Chip
            label={market.category || "Market"}
            size="small"
            sx={{
              background: COLORS.light,
              color: COLORS.secondary,
              fontWeight: 700,
            }}
          />
        </Stack>

        <Typography
          sx={{
            fontSize: 25,
            fontWeight: 800,
            color: COLORS.primary,
            mb: 1,
          }}
        >
          {market.price.toLocaleString(undefined, {
            maximumFractionDigits: 4,
          })}
        </Typography>

        <Stack direction="row" alignItems="center" spacing={0.5}>
          {positive ? (
            <TrendingUp sx={{ color: COLORS.green, fontSize: 19 }} />
          ) : (
            <TrendingDown sx={{ color: COLORS.red, fontSize: 19 }} />
          )}

          <Typography
            sx={{
              color: positive ? COLORS.green : COLORS.red,
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {positive ? "+" : ""}
            {market.change.toFixed(2)}%
          </Typography>

          <Typography sx={{ color: COLORS.muted, fontSize: 12 }}>
            daily change
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

const TradingChart = () => {
  const points = [
    78, 72, 76, 62, 67, 55, 61, 49, 53, 40, 45, 35, 43, 29, 36, 22, 28, 18,
  ];

  const chartPoints = points
    .map((point, index) => `${index * 28},${point * 2}`)
    .join(" ");

  return (
    <Box
      sx={{
        background: COLORS.white,
        p: { xs: 2, md: 3 },
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography fontWeight={800} color={COLORS.primary}>
            Market performance
          </Typography>
          <Typography fontSize={12} color={COLORS.muted}>
            Illustrative chart
          </Typography>
        </Box>

        <Chip
          label="Sample data"
          size="small"
          sx={{ background: COLORS.light, color: COLORS.muted }}
        />
      </Stack>

      <Box sx={{ width: "100%", overflow: "hidden" }}>
        <svg
          viewBox="0 0 480 170"
          width="100%"
          role="img"
          aria-label="Illustrative market performance chart"
        >
          {[30, 65, 100, 135].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="480"
              y2={y}
              stroke="#E8EEF3"
              strokeWidth="1"
            />
          ))}

          <polyline
            points={chartPoints}
            fill="none"
            stroke={COLORS.secondary}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0,0)"
          />
        </svg>
      </Box>

      <Stack direction="row" justifyContent="space-between">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <Typography key={day} color={COLORS.muted} fontSize={11}>
            {day}
          </Typography>
        ))}
      </Stack>
    </Box>
  );
};

const Benefit = ({ icon, title, description }: BenefitProps) => (
  <Stack direction="row" spacing={2.5} alignItems="flex-start">
    <Box
      sx={{
        minWidth: 52,
        height: 52,
        borderRadius: 2,
        background: "#E5F7F4",
        color: COLORS.secondary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </Box>

    <Box>
      <Typography
        sx={{ color: COLORS.primary, fontWeight: 800, mb: 0.8 }}
      >
        {title}
      </Typography>

      <Typography sx={{ color: COLORS.muted, lineHeight: 1.7, fontSize: 14 }}>
        {description}
      </Typography>
    </Box>
  </Stack>
);

const CompanyCard = ({
  title,
  description,
  icon,
}: CompanyCardProps) => (
  <Card
    elevation={0}
    sx={{
      height: "100%",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 3,
    }}
  >
    <CardContent sx={{ p: 3.5 }}>
      <Box sx={{ color: COLORS.secondary, mb: 2 }}>{icon}</Box>

      <Typography fontWeight={800} color={COLORS.primary} mb={1}>
        {title}
      </Typography>

      <Typography color={COLORS.muted} fontSize={14} lineHeight={1.8}>
        {description}
      </Typography>
    </CardContent>
  </Card>
);

const TestimonialCard = ({
  testimonial,
}: {
  testimonial: PublicTestimonial;
}) => (
  <Card
    elevation={0}
    sx={{
      height: "100%",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 3,
    }}
  >
    <CardContent sx={{ p: 3.5 }}>
      <Typography color="#F4AD36" fontSize={19} mb={2}>
        {"★".repeat(
          Math.min(5, Math.max(0, testimonial.rating || 5))
        )}
      </Typography>

      <Typography
        color={COLORS.text}
        fontSize={14}
        lineHeight={1.8}
        mb={3}
      >
        “{testimonial.message}”
      </Typography>

      <Divider sx={{ mb: 2 }} />

      <Typography fontWeight={800} color={COLORS.primary}>
        {testimonial.name}
      </Typography>

      <Typography fontSize={12} color={COLORS.muted}>
        {testimonial.role || "Platform user"}
      </Typography>
    </CardContent>
  </Card>
);

/* --------------------------------------------------
   MAIN HOME COMPONENT
-------------------------------------------------- */

const Home: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [markets, setMarkets] = useState<MarketItem[]>(DEFAULT_MARKETS);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketLive, setMarketLive] = useState(false);
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>(
    DEFAULT_TESTIMONIALS
  );

  /* -----------------------------------------------
     LOAD PUBLIC MARKET DATA
  ------------------------------------------------ */

  useEffect(() => {
    let active = true;

    const loadMarkets = async () => {
      try {
        const response = await fetch("/public/market-summary");

        if (!response.ok) {
          throw new Error("Unable to load market summary");
        }

        const result = await response.json();

        const data = Array.isArray(result)
          ? result
          : result.markets || result.data || [];

        if (!Array.isArray(data) || !data.length) {
          throw new Error("No market data returned");
        }

        const normalized: MarketItem[] = data
          .map((item: any) => ({
            symbol: String(item.symbol || item.ticker || ""),
            name: String(item.name || item.label || item.symbol || "Market"),
            price: Number(item.price ?? item.lastPrice ?? item.value),
            change: Number(item.change ?? item.changePercent ?? 0),
            category: item.category || item.type || "Market",
          }))
          .filter(
            (item: MarketItem) =>
              item.symbol &&
              Number.isFinite(item.price) &&
              Number.isFinite(item.change)
          );

        if (active && normalized.length) {
          setMarkets(normalized);
          setMarketLive(true);
        }
      } catch (error) {
        console.error("Market data error:", error);
        if (active) {
          setMarketLive(false);
        }
      } finally {
        if (active) {
          setMarketLoading(false);
        }
      }
    };

    loadMarkets();

    return () => {
      active = false;
    };
  }, []);

  /* -----------------------------------------------
     LOAD PUBLIC TESTIMONIALS
  ------------------------------------------------ */

  useEffect(() => {
    let active = true;

    const loadTestimonials = async () => {
      try {
        const response = await fetch("/testimonials");

        if (!response.ok) {
          throw new Error("Unable to load testimonials");
        }

        const result = await response.json();

        const data = Array.isArray(result)
          ? result
          : result.testimonials || result.data || [];

        if (!Array.isArray(data)) return;

        const published = data.filter(
          (item: PublicTestimonial) =>
            item.published === true
        );

        if (active && published.length) {
          setTestimonials(published);
        }
      } catch (error) {
        console.error("Testimonials error:", error);
      }
    };

    loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  /* -----------------------------------------------
     NAVIGATION
  ------------------------------------------------ */

  const goTo = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  const scrollTo = (id: string) => {
    setMobileOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const navigation = [
    { label: "Home", action: () => scrollTo("home") },
    { label: "Markets", action: () => scrollTo("markets") },
    { label: "About Us", action: () => scrollTo("about") },
    { label: "Company", action: () => goTo("/company") },
    { label: "Support", action: () => goTo("/support") },
  ];

  /* -----------------------------------------------
     NAVIGATION CONTENT
  ------------------------------------------------ */

  const desktopNavigation = (
    <Stack direction="row" alignItems="center" spacing={3}>
      {navigation.map((item) => (
        <Button
          key={item.label}
          onClick={item.action}
          sx={{
            color: COLORS.white,
            fontWeight: 600,
            fontSize: 13,
            textTransform: "none",
            "&:hover": { color: COLORS.accent },
          }}
        >
          {item.label}
        </Button>
      ))}

      <Button
        onClick={() => goTo("/login")}
        sx={{
          color: COLORS.white,
          fontWeight: 700,
          textTransform: "none",
        }}
      >
        Login
      </Button>

      <Button
        variant="contained"
        onClick={() => goTo("/register")}
        sx={{
          background: COLORS.accent,
          color: COLORS.dark,
          fontWeight: 800,
          px: 3,
          py: 1.2,
          borderRadius: 2,
          textTransform: "none",
          "&:hover": { background: "#00A98F" },
        }}
      >
        Get Started
      </Button>
    </Stack>
  );

  /* -----------------------------------------------
     RENDER
  ------------------------------------------------ */

  return (
    <Box sx={{ background: COLORS.white, minHeight: "100vh" }}>
      {/* NAVBAR */}

      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: COLORS.primary,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 82 }}>
            <Box
              onClick={() => scrollTo("home")}
              sx={{ cursor: "pointer", flexGrow: 1 }}
            >
              <CompanyLogo />
            </Box>

            {!isMobile && desktopNavigation}

            {isMobile && (
              <IconButton
                onClick={() => setMobileOpen(!mobileOpen)}
                sx={{ color: COLORS.white }}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* MOBILE MENU */}

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      >
        <Box
          sx={{
            width: 280,
            p: 3,
            background: COLORS.primary,
            minHeight: "100%",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            mb={4}
          >
            <CompanyLogo />
            <IconButton
              onClick={() => setMobileOpen(false)}
              sx={{ color: COLORS.white }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>

          <Stack spacing={1}>
            {navigation.map((item) => (
              <Button
                key={item.label}
                fullWidth
                onClick={item.action}
                sx={{
                  color: COLORS.white,
                  justifyContent: "flex-start",
                  textTransform: "none",
                  py: 1.5,
                }}
              >
                {item.label}
              </Button>
            ))}

            <Divider sx={{ borderColor: "rgba(255,255,255,0.2)", my: 2 }} />

            <Button
              fullWidth
              onClick={() => goTo("/login")}
              sx={{ color: COLORS.white, textTransform: "none" }}
            >
              Login
            </Button>

            <Button
              fullWidth
              variant="contained"
              onClick={() => goTo("/register")}
              sx={{
                background: COLORS.accent,
                color: COLORS.dark,
                fontWeight: 800,
                textTransform: "none",
              }}
            >
              Get Started
            </Button>
          </Stack>
        </Box>
      </Drawer>

      {/* HERO */}

      <Box
        id="home"
        sx={{
          background: `linear-gradient(115deg, rgba(7,27,44,.98), rgba(16,42,67,.91)), url("/global-market-hero.png.PNG")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: COLORS.white,
          py: { xs: 9, md: 14 },
          scrollMarginTop: "90px",
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={5} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                icon={<CheckCircle sx={{ color: COLORS.accent + " !important" }} />}
                label="Your gateway to global markets"
                sx={{
                  color: COLORS.white,
                  background: "rgba(255,255,255,0.1)",
                  mb: 3,
                  fontWeight: 600,
                }}
              />

              <Typography
                variant="h1"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: 39, sm: 50, md: 66 },
                  lineHeight: 1.12,
                  maxWidth: 800,
                  mb: 3,
                }}
              >
                Explore the Markets.
                <Box component="span" sx={{ color: COLORS.accent }}>
                  {" "}Discover Opportunities.
                </Box>
              </Typography>

              <Typography
                sx={{
                  color: "#C5D2DF",
                  fontSize: { xs: 15, md: 18 },
                  lineHeight: 1.9,
                  maxWidth: 650,
                  mb: 4,
                }}
              >
                Access market information, explore trading opportunities
                and discover a digital platform designed to bring global
                financial markets closer to you.
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
              >
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => goTo("/register")}
                  sx={{
                    background: COLORS.accent,
                    color: COLORS.dark,
                    fontWeight: 800,
                    px: 3.5,
                    py: 1.7,
                    textTransform: "none",
                    borderRadius: 2,
                    "&:hover": { background: "#00A98F" },
                  }}
                >
                  Open an Account
                </Button>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => scrollTo("markets")}
                  sx={{
                    borderColor: "rgba(255,255,255,0.5)",
                    color: COLORS.white,
                    px: 3.5,
                    py: 1.7,
                    textTransform: "none",
                    borderRadius: 2,
                    "&:hover": {
                      borderColor: COLORS.accent,
                      color: COLORS.accent,
                    },
                  }}
                >
                  Explore Markets
                </Button>
              </Stack>

              <Stack
                direction="row"
                spacing={4}
                mt={6}
                flexWrap="wrap"
                useFlexGap
              >
                <Box>
                  <Typography fontSize={25} fontWeight={900}>
                    Global
                  </Typography>
                  <Typography color="#AFC0CF" fontSize={12}>
                    Market access
                  </Typography>
                </Box>

                <Box>
                  <Typography fontSize={25} fontWeight={900}>
                    Digital
                  </Typography>
                  <Typography color="#AFC0CF" fontSize={12}>
                    Platform experience
                  </Typography>
                </Box>

                <Box>
                  <Typography fontSize={25} fontWeight={900}>
                    Support
                  </Typography>
                  <Typography color="#AFC0CF" fontSize={12}>
                    Customer assistance
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 4,
                  p: { xs: 2.5, md: 4 },
                  backdropFilter: "blur(10px)",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={3}
                >
                  <Typography fontWeight={800} fontSize={18}>
                    Market Snapshot
                  </Typography>

                  <Chip
                    label={marketLive ? "API connected" : "Sample data"}
                    size="small"
                    sx={{
                      background: "rgba(0,191,166,0.15)",
                      color: COLORS.accent,
                      fontWeight: 700,
                    }}
                  />
                </Stack>

                {markets.slice(0, 4).map((market) => (
                  <Box
                    key={market.symbol}
                    sx={{
                      py: 2,
                      borderBottom: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Box>
                        <Typography fontWeight={800}>
                          {market.symbol}
                        </Typography>
                        <Typography fontSize={12} color="#AFC0CF">
                          {market.name}
                        </Typography>
                      </Box>

                      <Box textAlign="right">
                        <Typography fontWeight={700}>
                          {market.price.toLocaleString(undefined, {
                            maximumFractionDigits: 4,
                          })}
                        </Typography>

                        <Typography
                          fontSize={12}
                          fontWeight={700}
                          color={
                            market.change >= 0
                              ? "#42D6A4"
                              : "#FF8585"
                          }
                        >
                          {market.change >= 0 ? "+" : ""}
                          {market.change.toFixed(2)}%
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                ))}

                <Button
                  fullWidth
                  onClick={() => goTo("/market")}
                  endIcon={<ArrowForward />}
                  sx={{
                    mt: 2,
                    color: COLORS.accent,
                    fontWeight: 800,
                    textTransform: "none",
                  }}
                >
                  View All Markets
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* MARKET TICKER */}

      <MarketTicker markets={markets} />

      {/* MARKETS */}

      <Box
        id="markets"
        sx={{
          py: { xs: 8, md: 12 },
          background: COLORS.white,
          scrollMarginTop: "100px",
        }}
      >
        <Container maxWidth="xl">
          <SectionHeading
            eyebrow="Explore the markets"
            title="Discover Global Market Information"
            description="Explore a selection of market instruments and follow the information available through our digital platform."
          />

          {marketLoading && (
            <Box sx={{ mb: 3 }}>
              <LinearProgress />
            </Box>
          )}

          <Grid container spacing={3}>
            {markets.map((market) => (
              <Grid item xs={12} sm={6} md={4} key={market.symbol}>
                <MarketCard market={market} />
              </Grid>
            ))}
          </Grid>

          <Box textAlign="center" mt={5}>
            <Button
              variant="contained"
              onClick={() => goTo("/market")}
              endIcon={<ArrowForward />}
              sx={{
                background: COLORS.primary,
                px: 4,
                py: 1.5,
                borderRadius: 2,
                fontWeight: 800,
                textTransform: "none",
                "&:hover": { background: COLORS.secondary },
              }}
            >
              Explore All Markets
            </Button>
          </Box>
        </Container>
      </Box>

      {/* CHART SECTION */}

      <Box sx={{ background: COLORS.light, py: { xs: 8, md: 11 } }}>
        <Container maxWidth="xl">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={5}>
              <Typography
                sx={{
                  color: COLORS.secondary,
                  fontWeight: 800,
                  fontSize: 12,
                  letterSpacing: 2,
                  mb: 2,
                }}
              >
                MARKET INSIGHTS
              </Typography>

              <Typography
                variant="h3"
                sx={{
                  color: COLORS.primary,
                  fontWeight: 900,
                  fontSize: { xs: 30, md: 40 },
                  mb: 2.5,
                }}
              >
                Stay Informed.
                <br />
                Make Better Decisions.
              </Typography>

              <Typography
                color={COLORS.muted}
                lineHeight={1.9}
                mb={3}
              >
                Access market information and explore financial instruments
                from one convenient digital destination. Review available
                market data and make decisions based on your own research
                and risk tolerance.
              </Typography>

              <Stack spacing={2}>
                {[
                  "Explore different market categories",
                  "Review available market information",
                  "Access your trading platform",
                ].map((item) => (
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    key={item}
                  >
                    <CheckCircle
                      sx={{ color: COLORS.accent, fontSize: 19 }}
                    />
                    <Typography color={COLORS.text} fontSize={14}>
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <Button
                variant="contained"
                onClick={() => goTo("/trading")}
                endIcon={<ArrowForward />}
                sx={{
                  mt: 4,
                  background: COLORS.secondary,
                  px: 3,
                  py: 1.5,
                  fontWeight: 800,
                  textTransform: "none",
                }}
              >
                Visit Trading Platform
              </Button>
            </Grid>

            <Grid item xs={12} md={7}>
              <TradingChart />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* SUPPORT STRIP */}

      <Box sx={{ background: COLORS.primary, py: 4 }}>
        <Container maxWidth="xl">
          <Grid container alignItems="center" spacing={3}>
            <Grid item xs={12} md={8}>
              <Stack direction="row" spacing={2} alignItems="center">
                <SupportAgent
                  sx={{ color: COLORS.accent, fontSize: 43 }}
                />
                <Box>
                  <Typography
                    fontWeight={800}
                    color={COLORS.white}
                    fontSize={18}
                  >
                    Need assistance?
                  </Typography>
                  <Typography color="#C5D2DF" fontSize={13}>
                    Our support team is available to help with platform
                    enquiries.
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} md={4} textAlign={{ xs: "left", md: "right" }}>
              <Button
                variant="contained"
                onClick={() => goTo("/support")}
                sx={{
                  background: COLORS.accent,
                  color: COLORS.dark,
                  fontWeight: 800,
                  textTransform: "none",
                  px: 3,
                }}
              >
                Contact Support
              </Button>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* BENEFITS */}

      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl">
          <SectionHeading
            eyebrow="Why Global Digital Market"
            title="A Platform Built Around Accessibility"
            description="A digital environment designed to make market information and platform services easier to access."
          />

          <Grid container spacing={5}>
            <Grid item xs={12} md={6}>
              <Stack spacing={4}>
                <Benefit
                  icon={<Public fontSize="large" />}
                  title="Global Market Perspective"
                  description="Explore a range of financial market categories and follow relevant market information."
                />

                <Benefit
                  icon={<Speed fontSize="large" />}
                  title="Convenient Digital Access"
                  description="Navigate the platform and access its available features through a responsive digital experience."
                />

                <Benefit
                  icon={<Security fontSize="large" />}
                  title="Security Awareness"
                  description="We encourage responsible account practices and careful handling of personal login information."
                />

                <Benefit
                  icon={<SupportAgent fontSize="large" />}
                  title="Customer Support"
                  description="Find support information and contact the team when you need assistance with the platform."
                />
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  height: "100%",
                  minHeight: 350,
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                  p: { xs: 4, md: 6 },
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  color: COLORS.white,
                }}
              >
                <AccountBalanceWallet
                  sx={{ color: COLORS.accent, fontSize: 55, mb: 3 }}
                />

                <Typography
                  variant="h4"
                  fontWeight={900}
                  mb={2}
                  fontSize={{ xs: 27, md: 35 }}
                >
                  Your Digital Market Journey Starts Here
                </Typography>

                <Typography
                  color="#D2DFE9"
                  lineHeight={1.9}
                  mb={4}
                >
                  Create an account to explore the platform, review its
                  available features and access the services offered by
                  Global Digital Market.
                </Typography>

                <Button
                  variant="contained"
                  onClick={() => goTo("/register")}
                  endIcon={<ArrowForward />}
                  sx={{
                    alignSelf: "flex-start",
                    background: COLORS.accent,
                    color: COLORS.dark,
                    fontWeight: 800,
                    px: 3,
                    py: 1.5,
                    textTransform: "none",
                  }}
                >
                  Get Started
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ABOUT */}

      <Box
        id="about"
        sx={{
          background: COLORS.light,
          py: { xs: 8, md: 12 },
          scrollMarginTop: "100px",
        }}
      >
        <Container maxWidth="xl">
          <SectionHeading
            eyebrow="About our platform"
            title="Connecting You With Digital Markets"
            description="Global Digital Market provides a digital environment where visitors can explore market information, learn about available platform services and access support."
          />

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <CompanyCard
                icon={<Public sx={{ fontSize: 38 }} />}
                title="Our Vision"
                description="To provide an accessible digital destination for people interested in exploring global financial markets."
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <CompanyCard
                icon={<ShowChart sx={{ fontSize: 38 }} />}
                title="Our Platform"
                description="A digital platform designed to bring market information, account access and platform services together."
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <CompanyCard
                icon={<SupportAgent sx={{ fontSize: 38 }} />}
                title="Our Commitment"
                description="To make platform information accessible and provide clear ways for users to contact customer support."
              />
            </Grid>
          </Grid>

          <Box textAlign="center" mt={5}>
            <Button
              onClick={() => goTo("/company")}
              endIcon={<ArrowForward />}
              sx={{
                color: COLORS.secondary,
                fontWeight: 800,
                textTransform: "none",
              }}
            >
              Learn More About Our Company
            </Button>
          </Box>
        </Container>
      </Box>

      {/* TESTIMONIALS */}

      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl">
          <SectionHeading
            eyebrow="Testimonials"
            title="What Platform Users Say"
            description="Read feedback from users whose testimonials have been approved for publication."
          />

          <Grid container spacing={3}>
            {testimonials.slice(0, 6).map((testimonial, index) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={testimonial.id ?? index}
              >
                <TestimonialCard testimonial={testimonial} />
              </Grid>
            ))}
          </Grid>

          {testimonials.length === 0 && (
            <Typography textAlign="center" color={COLORS.muted}>
              No published testimonials are available at the moment.
            </Typography>
          )}
        </Container>
      </Box>

      {/* RISK DISCLOSURE */}

      <Box
        sx={{
          background: "#FFF8E8",
          borderTop: "1px solid #F4E6C7",
          borderBottom: "1px solid #F4E6C7",
          py: 4,
        }}
      >
        <Container maxWidth="xl">
          <Typography
            color="#8A641F"
            fontWeight={900}
            fontSize={15}
            mb={1}
          >
            Risk Disclosure
          </Typography>

          <Typography
            color="#806B43"
            fontSize={13}
            lineHeight={1.9}
          >
            Trading and investing in financial instruments involves risk
            and may not be suitable for every individual. Prices can rise
            or fall, and you may lose some or all of your invested capital.
            Leveraged products, including CFDs where offered, carry
            additional risks. Make sure you understand the products and
            risks involved before making any financial decision. Past
            performance is not a reliable indicator of future results.
          </Typography>
        </Container>
      </Box>

      {/* FINAL CTA */}

      <Box
        sx={{
          background: COLORS.primary,
          py: { xs: 7, md: 9 },
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h3"
            fontWeight={900}
            color={COLORS.white}
            fontSize={{ xs: 29, md: 40 }}
            mb={2}
          >
            Explore Your Digital Market Experience
          </Typography>

          <Typography color="#C5D2DF" lineHeight={1.8} mb={4}>
            Discover the platform, explore available market information
            and find the support you need.
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="center"
          >
            <Button
              variant="contained"
              onClick={() => goTo("/register")}
              sx={{
                background: COLORS.accent,
                color: COLORS.dark,
                fontWeight: 800,
                px: 4,
                py: 1.5,
                textTransform: "none",
              }}
            >
              Create an Account
            </Button>

            <Button
              variant="outlined"
              onClick={() => goTo("/support")}
              sx={{
                color: COLORS.white,
                borderColor: COLORS.white,
                px: 4,
                py: 1.5,
                textTransform: "none",
              }}
            >
              Contact Us
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* FOOTER */}

      <Box sx={{ background: COLORS.dark, color: COLORS.white, pt: 7, pb: 3 }}>
        <Container maxWidth="xl">
          <Grid container spacing={5}>
            <Grid item xs={12} md={4}>
              <CompanyLogo />

              <Typography
                color="#AFC0CF"
                fontSize={13}
                lineHeight={1.9}
                mt={3}
                maxWidth={330}
              >
                Global Digital Market provides a digital destination for
                exploring market information and accessing platform
                services.
              </Typography>

              <Stack direction="row" spacing={1} mt={3}>
                {[Facebook, LinkedIn, Instagram, XIcon].map(
                  (SocialIcon, index) => (
                    <IconButton
                      key={index}
                      aria-label={`Social media ${index + 1}`}
                      sx={{
                        color: COLORS.white,
                        background: "rgba(255,255,255,0.08)",
                        "&:hover": {
                          background: COLORS.secondary,
                        },
                      }}
                    >
                      <SocialIcon fontSize="small" />
                    </IconButton>
                  )
                )}
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography fontWeight={800} mb={2}>
                Quick Links
              </Typography>

              <Stack spacing={1.5}>
                {[
                  ["Home", "home"],
                  ["Markets", "markets"],
                  ["About Us", "about"],
                ].map(([label, id]) => (
                  <Typography
                    key={id}
                    onClick={() => scrollTo(id)}
                    sx={{
                      color: "#AFC0CF",
                      fontSize: 13,
                      cursor: "pointer",
                      "&:hover": { color: COLORS.accent },
                    }}
                  >
                    {label}
                  </Typography>
                ))}
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography fontWeight={800} mb={2}>
                Platform
              </Typography>

              <Stack spacing={1.5}>
                {[
                  ["Login", "/login"],
                  ["Register", "/register"],
                  ["Trading", "/trading"],
                  ["Market", "/market"],
                  ["Company", "/company"],
                ].map(([label, path]) => (
                  <Typography
                    key={path}
                    onClick={() => goTo(path)}
                    sx={{
                      color: "#AFC0CF",
                      fontSize: 13,
                      cursor: "pointer",
                      "&:hover": { color: COLORS.accent },
                    }}
                  >
                    {label}
                  </Typography>
                ))}
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography fontWeight={800} mb={2}>
                Contact Information
              </Typography>

              <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Email sx={{ color: COLORS.accent, fontSize: 19 }} />
                  <Typography color="#AFC0CF" fontSize={13}>
                    {SUPPORT_EMAIL}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center">
                  <SupportAgent
                    sx={{ color: COLORS.accent, fontSize: 19 }}
                  />
                  <Typography color="#AFC0CF" fontSize={13}>
                    Customer Support
                  </Typography>
                </Stack>

                <Button
                  variant="outlined"
                  onClick={() => goTo("/support")}
                  sx={{
                    alignSelf: "flex-start",
                    color: COLORS.accent,
                    borderColor: COLORS.accent,
                    textTransform: "none",
                    mt: 1,
                  }}
                >
                  Visit Support Centre
                </Button>
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ borderColor: "rgba(255,255,255,0.12)", my: 5 }} />

          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Typography color="#8299AD" fontSize={12}>
              © {new Date().getFullYear()} Global Digital Market. All
              rights reserved.
            </Typography>

            <Stack
              direction="row"
              spacing={2}
              flexWrap="wrap"
              useFlexGap
            >
              <Typography
                color="#8299AD"
                fontSize={12}
                sx={{ cursor: "pointer" }}
                onClick={() => goTo("/privacy")}
              >
                Privacy Policy
              </Typography>

              <Typography
                color="#8299AD"
                fontSize={12}
                sx={{ cursor: "pointer" }}
                onClick={() => goTo("/terms")}
              >
                Terms & Conditions
              </Typography>

              <Typography
                color="#8299AD"
                fontSize={12}
                sx={{ cursor: "pointer" }}
                onClick={() => goTo("/support")}
              >
                Support
              </Typography>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
