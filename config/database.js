
const store = {
  wallets: new Map(),
  idempotencyKeys: new Map(),
  locks: new Map(),
};

const initializeWallet = (userId) => {
  if (!store.wallets.has(userId)) {
    store.wallets.set(userId, {
      balance: 0,
      operations: [],
      createdAt: new Date().toISOString(),
    });
  }
};

const getWallet = (userId) => {
  initializeWallet(userId);
  return store.wallets.get(userId);
};

const acquireLock = async (userId) => {
  const maxWaitTime = 5000;
  const startTime = Date.now();
  
  while (store.locks.get(userId)) {
    if (Date.now() - startTime > maxWaitTime) {
      throw new Error("Lock acquisition timeout");
    }
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  store.locks.set(userId, true);
};

const releaseLock = (userId) => {
  store.locks.set(userId, false);
};

const checkIdempotencyKey = (idempotencyKey) => {
  return store.idempotencyKeys.get(idempotencyKey);
};

const storeIdempotencyKey = (idempotencyKey, response) => {
  store.idempotencyKeys.set(idempotencyKey, response);
};

module.exports = {
  store,
  getWallet,
  acquireLock,
  releaseLock,
  checkIdempotencyKey,
  storeIdempotencyKey,
};