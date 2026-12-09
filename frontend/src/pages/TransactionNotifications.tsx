
import React, { useEffect, useState } from "react";
import { Box, Chip, Typography } from "@mui/material";

type Transaction = {
  id: number;
  country: string;
  flag: string;
  type: "DEPOSIT" | "WITHDRAWAL";
  amount: number;
};

const demoTransactions: Transaction[] = [
  { id: 1, country: "United States", flag: "🇺🇸", type: "DEPOSIT", amount: 25000 },
  { id: 2, country: "United Kingdom", flag: "🇬🇧", type: "WITHDRAWAL", amount: 50000 },
  { id: 3, country: "Canada", flag: "🇨🇦", type: "DEPOSIT", amount: 12500 },
  { id: 4, country: "Australia", flag: "🇦🇺", type: "WITHDRAWAL", amount: 8500 },
  { id: 5, country: "Germany", flag: "🇩🇪", type: "DEPOSIT", amount: 32000 },
  { id: 6, country: "France", flag: "🇫🇷", type: "WITHDRAWAL", amount: 18000 },
  { id: 7, country: "Japan", flag: "🇯🇵", type: "DEPOSIT", amount: 42000 },
  { id: 8, country: "Switzerland", flag: "🇨🇭", type: "WITHDRAWAL", amount: 15000 },
];

const positions = [
  { top: "14%", left: "3%" },
  { top: "25%", right: "3%" },
  { top: "48%", left: "2%" },
  { top: "58%", right: "3%" },
  { top: "72%", left: "8%" },
  { top: "38%", right: "12%" },
  { top: "82%", right: "8%" },
  { top: "12%", right: "22%" },
];

const TransactionNotifications: React.FC = () => {
  const [transactions, setTransactions] = useState(demoTransactions);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions((previous) => {
        const shuffled = [...previous].sort(() => Math.random() - 0.5);
        return shuffled;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1200,
        overflow: "hidden",
      }}
    >
      {transactions.map((transaction, index) => {
        const position = positions[index];

        const isDeposit = transaction.type === "DEPOSIT";

        return (
          <Box
            key={transaction.id}
            sx={{
              position: "absolute",
              ...position,
              width: { xs: 190, sm: 245 },
              p: 1.5,
              borderRadius: 2.5,
              background: "rgba(255,255,255,0.97)",
              border: `1px solid ${
                isDeposit ? "#16A36A" : "#3285D5"
              }`,
              boxShadow: "0 8px 28px rgba(0,0,0,0.16)",
              animation: `floatNotification ${
                4 + (index % 3)
              }s ease-in-out infinite`,
              animationDelay: `${index * 0.25}s`,
              "@keyframes floatNotification": {
                "0%, 100%": {
                  transform: "translateY(0px)",
                  opacity: 0.9,
                },
                "50%": {
                  transform: "translateY(-12px)",
                  opacity: 1,
                },
              },
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <Typography fontSize={23}>
                {transaction.flag}
              </Typography>

              <Box flex={1} minWidth={0}>
                <Typography
                  fontSize={10}
                  fontWeight={800}
                  color={isDeposit ? "#168653" : "#2879C5"}
                >
                  {transaction.type === "DEPOSIT"
                    ? "DEPOSIT"
                    : "WITHDRAWAL"}
                </Typography>

                <Typography
                  fontSize={12}
                  fontWeight={700}
                  color="#183247"
                  noWrap
                >
                  {transaction.country}
                </Typography>
              </Box>

              <Chip
                size="small"
                label="DEMO"
                sx={{
                  height: 19,
                  fontSize: 9,
                  fontWeight: 800,
                }}
              />
            </Box>

            <Typography
              fontWeight={900}
              fontSize={19}
              color={isDeposit ? "#168653" : "#2879C5"}
              mt={1}
            >
              ${transaction.amount.toLocaleString("en-US")}
            </Typography>

            <Typography fontSize={10} color="#718096">
              Illustrative transaction
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default TransactionNotifications;
