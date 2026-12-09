
const marketService = require("../services/market.service");

function initializeMarketSocket(io) {
  const marketNamespace = io.of("/markets");

  marketNamespace.on("connection", socket => {
    console.log("Market client connected:", socket.id);

    socket.emit("market:connected", {
      connected: true,
      timestamp: new Date().toISOString()
    });

    socket.on("market:subscribe", async () => {
      try {
        const result = await marketService.getMarketSummary();

        socket.emit("market:summary", result);
      } catch (error) {
        socket.emit("market:error", {
          message: error.message
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("Market client disconnected:", socket.id);
    });
  });

  // Broadcast updated summaries periodically.
  const timer = setInterval(async () => {
    try {
      const result = await marketService.getMarketSummary();

      marketNamespace.emit("market:summary", result);
    } catch (error) {
      marketNamespace.emit("market:error", {
        message: error.message
      });
    }
  }, 60000);

  return () => clearInterval(timer);
}

module.exports = initializeMarketSocket;
