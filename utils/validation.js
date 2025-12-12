const validateTopupData = (req) => {
  const { userId, amountUSD, idempotencyKey } = req.body;
  
  if (!userId) {
    throw new Error("userId is required");
  }
  if (!amountUSD || amountUSD <= 0) {
    throw new Error("amountUSD must be a positive number");
  }
  if (!idempotencyKey) {
    throw new Error("idempotencyKey is required");
  }
};

const validateRewardData = (req) => {
  const { userId, amountCoins, rewardId, idempotencyKey } = req.body;
  
  if (!userId) {
    throw new Error("userId is required");
  }
  if (!amountCoins || amountCoins <= 0) {
    throw new Error("amountCoins must be a positive number");
  }
  if (!rewardId) {
    throw new Error("rewardId is required");
  }
  if (!idempotencyKey) {
    throw new Error("idempotencyKey is required");
  }
};

module.exports = {
  validateTopupData,
  validateRewardData,
};