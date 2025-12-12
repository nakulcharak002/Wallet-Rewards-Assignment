const express = require('express');
const app = express();

app.use(express.json());

const walletRouter = require("../routes/wallet");
const gameRouter = require("../routes/game");

app.use("/wallet", walletRouter);
app.use("/game", gameRouter);

app.listen(7778, () => {
  console.log('Server is running on http://localhost:7778');
  console.log('Wallet & Rewards System ready');
});

module.exports = app;