const express = require("express");
const walletRouter = express.Router();
const { validateTopupData } = require("../utils/validation");
const { rateLimiter } = require("../middlewares/auth");
const {
  getWallet,
  acquireLock,
  releaseLock,
  checkIdempotencyKey,
  storeIdempotencyKey,
} = require("../config/database");

walletRouter.post("/topup", rateLimiter, async (req, res) => {
  try {
    validateTopupData(req);
    const { userId, amountUSD, idempotencyKey } = req.body;
    // Check idempotency first
    const existingResponse = checkIdempotencyKey(idempotencyKey);
    if (existingResponse) {
      return res.json(existingResponse);
    }
    
    // Acquire lock
    await acquireLock(userId);
    
    try {
      const wallet = getWallet(userId);
      const coinsToAdd = amountUSD;
      const oldBalance = wallet.balance;
      wallet.balance += coinsToAdd;
      
      const operation = {
        type: "topup",
        amount: coinsToAdd,
        amountUSD,
        oldBalance,
        newBalance: wallet.balance,
        timestamp: new Date().toISOString(),
        idempotencyKey,
      };
      wallet.operations.push(operation);
      
      const response = {
        message: "Topup successful",
        userId,
        amountUSD,
        coinsAdded: coinsToAdd,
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

walletRouter.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new Error("userId is required");
    }
    
    const wallet = getWallet(userId);
    
    res.json({
      userId,
      balance: wallet.balance,
      totalOperations: wallet.operations.length,
      recentOperations: wallet.operations.slice(-10),
      createdAt: wallet.createdAt,
    });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

module.exports = walletRouter;