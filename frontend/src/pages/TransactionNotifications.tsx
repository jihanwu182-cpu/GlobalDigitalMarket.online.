
import React, { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";

type Transaction = {
  id: number;
  name: string;
  country: string;
  flag: string;
  type: "DEPOSIT" | "WITHDRAWAL";
  amount: number;
};

const transactions: Transaction[] = [
  { id: 1, name: "Chinedu Okafor", country: "Nigeria", flag: "🇳🇬", type: "DEPOSIT", amount: 25000 },
  { id: 2, name: "Thabo Mokoena", country: "South Africa", flag: "🇿🇦", type: "WITHDRAWAL", amount: 50000 },
  { id: 3, name: "Kwame Mensah", country: "Ghana", flag: "🇬🇭", type: "DEPOSIT", amount: 15000 },
  { id: 4, name: "Brian Kiptoo", country: "Kenya", flag: "🇰🇪", type: "WITHDRAWAL", amount: 12000 },
  { id: 5, name: "Omar Hassan", country: "Egypt", flag: "🇪🇬", type: "DEPOSIT", amount: 32000 },
  { id: 6, name: "Daniel Okello", country: "Uganda", flag: "🇺🇬", type: "WITHDRAWAL", amount: 8500 },
  { id: 7, name: "Juma Mwinyi", country: "Tanzania", flag: "🇹🇿", type: "DEPOSIT", amount: 18000 },
  { id: 8, name: "Youssef Amrani", country: "Morocco", flag: "🇲🇦", type: "WITHDRAWAL", amount: 22000 },
  { id: 9, name: "Jean Claude Niyonzima", country: "Rwanda", flag: "🇷🇼", type: "DEPOSIT", amount: 9000 },
  { id: 10, name: "Chanda Banda", country: "Zambia", flag: "🇿🇲", type: "WITHDRAWAL", amount: 14000 },
  { id: 11, name: "Tendai Moyo", country: "Zimbabwe", flag: "🇿🇼", type: "DEPOSIT", amount: 11000 },
  { id: 12, name: "Kabelo Molefe", country: "Botswana", flag: "🇧🇼", type: "WITHDRAWAL", amount: 16000 },
  { id: 13, name: "Mamadou Diop", country: "Senegal", flag: "🇸🇳", type: "DEPOSIT", amount: 13000 },
  { id: 14, name: "Samuel Mbarga", country: "Cameroon", flag: "🇨🇲", type: "WITHDRAWAL", amount: 19000 },
  { id: 15, name: "Abebe Bekele", country: "Ethiopia", flag: "🇪🇹", type: "DEPOSIT", amount: 21000 },
  { id: 16, name: "Amina Hassan", country: "Somalia", flag: "🇸🇴", type: "WITHDRAWAL", amount: 17000 },
  { id: 17, name: "Nkosinathi Dlamini", country: "Eswatini", flag: "🇸🇿", type: "DEPOSIT", amount: 14500 },
  { id: 18, name: "Jean Baptiste Koffi", country: "Ivory Coast", flag: "🇨🇮", type: "WITHDRAWAL", amount: 23000 },
  { id: 19, name: "Fatima Abdullahi", country: "Niger", flag: "🇳🇪", type: "DEPOSIT", amount: 10500 },
  { id: 20, name: "Mohamed Ali", country: "Tunisia", flag: "🇹🇳", type: "WITHDRAWAL", amount: 19500 },
  { id: 21, name: "James Anderson", country: "United States", flag: "🇺🇸", type: "DEPOSIT", amount: 25000 },
  { id: 22, name: "Oliver Thompson", country: "United Kingdom", flag: "🇬🇧", type: "WITHDRAWAL", amount: 50000 },
  { id: 23, name: "Ethan Wilson", country: "Canada", flag: "🇨🇦", type: "DEPOSIT", amount: 12500 },
  { id: 24, name: "Jack Mitchell", country: "Australia", flag: "🇦🇺", type: "WITHDRAWAL", amount: 8500 },
  { id: 25, name: "Lukas Schneider", country: "Germany", flag: "🇩🇪", type: "DEPOSIT", amount: 32000 },
  { id: 26, name: "Pierre Martin", country: "France", flag: "🇫🇷", type: "WITHDRAWAL", amount: 18000 },
  { id: 27, name: "Haruto Tanaka", country: "Japan", flag: "🇯🇵", type: "DEPOSIT", amount: 42000 },
  { id: 28, name: "Luca Müller", country: "Switzerland", flag: "🇨🇭", type: "WITHDRAWAL", amount: 15000 },
  { id: 29, name: "Carlos Garcia", country: "Spain", flag: "🇪🇸", type: "DEPOSIT", amount: 27500 },
  { id: 30, name: "Daniel Smith", country: "New Zealand", flag: "🇳🇿", type: "WITHDRAWAL", amount: 16500 },
];

const positions = [
  { top: 18, left: 12 },
  { top: 18, right: 12 },
  { top: "35%", left: 12 },
  { top: "35%", right: 12 },
  { bottom: 18, left: 12 },
  { bottom: 18, right: 12 },
  { top: "52%", left: "50%", transform: "translateX(-50%)" },
];

const TransactionNotifications: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  const position = positions[currentIndex % positions.length];

  useEffect(() => {
    setVisible(true);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3200);

    const nextTimer = setTimeout(() => {
      setCurrentIndex((previous) =>
        (previous + 1) % transactions.length
      );
    }, 4200);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(nextTimer);
    };
  }, [currentIndex]);

  const transaction = transactions[currentIndex];
  const isDeposit = transaction.type === "DEPOSIT";

  return (
    <Box
      sx={{
        position: "fixed",
        ...position,
        zIndex: 1200,
        width: { xs: 175, sm: 205 },
        maxWidth: "calc(100vw - 24px)",
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        transform: visible
          ? position.transform || "translateY(0)"
          : "translateY(10px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      <Box
        sx={{
          p: 1,
          borderRadius: 2,
          background: "rgba(255,255,255,0.97)",
          border: `1px solid ${isDeposit ? "#16A36A" : "#3285D5"}`,
          boxShadow: "0 4px 16px rgba(0,0,0,0.13)",
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <Typography fontSize={21}>
            {transaction.flag}
          </Typography>

          <Box flex={1} minWidth={0}>
            <Typography
              fontSize={9}
              fontWeight={800}
              color={isDeposit ? "#168653" : "#2879C5"}
            >
              {transaction.type}
            </Typography>

            <Typography
              fontSize={11}
              fontWeight={700}
              color="#183247"
              noWrap
            >
              {transaction.name}
            </Typography>

            <Typography fontSize={9} color="#718096" noWrap>
              {transaction.country}
            </Typography>
          </Box>
        </Box>

        <Typography
          fontWeight={900}
          fontSize={16}
          color={isDeposit ? "#168653" : "#2879C5"}
          mt={0.5}
        >
          ${transaction.amount.toLocaleString("en-US")}
        </Typography>
      </Box>
    </Box>
  );
};

export default TransactionNotifications;
