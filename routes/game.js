const express = require("express");
const gameRouter = express.Router();
const { validateRewardData } = require("../utils/validation");
const { rateLimiter } = require("../middlewares/auth");
const {
  getWallet,
  acquireLock,
  releaseLock,
  checkIdempotencyKey,
  storeIdempotencyKey,
} = require("../config/database");

gameRouter.post("/reward", rateLimiter, async (req, res) => {
  try {
    validateRewardData(req);
    
    const { userId, amountCoins, rewardId, idempotencyKey } = req.body;
    
    // Check idempotency first
    const existingResponse = checkIdempotencyKey(idempotencyKey);
    if (existingResponse) {
      return res.json(existingResponse);
    }
    
    // Acquire lock
    await acquireLock(userId);
    
    try {
      const wallet = getWallet(userId);
      const oldBalance = wallet.balance;
      wallet.balance += amountCoins;
      
      const operation = {
        type: "reward",
        amount: amountCoins,
        rewardId,
        oldBalance,
        newBalance: wallet.balance,
        timestamp: new Date().toISOString(),
        idempotencyKey,
      };
      wallet.operations.push(operation);
      
      const response = {
        message: "Reward credited successfully",
        userId,
        rewardId,
        coinsAdded: amountCoins,
        oldBalance,
        newBalance: wallet.balance,
        timestamp: operation.timestamp,
      };
      
      storeIdempotencyKey(idempotencyKey, response);
      res.json(response);
      
    } finally {
      releaseLock(userId);
    }
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

module.exports = gameRouter;