const rateLimiter = (() => {
  const requests = new Map();
  const RATE_LIMIT = 100;
  const WINDOW = 60000;

  return (req, res, next) => {
    const userId = req.body.userId || req.params.userId;
    if (!userId) return next();

    const now = Date.now();
    const userRequests = requests.get(userId);

    if (!userRequests || now > userRequests.resetTime) {
      requests.set(userId, { count: 1, resetTime: now + WINDOW });
      return next();
    }

    if (userRequests.count >= RATE_LIMIT) {
      return res.status(429).json({
        message: "Rate limit exceeded. Please try again later.",
      });
    }

    userRequests.count++;
    next();
  };
})();

module.exports = { rateLimiter };