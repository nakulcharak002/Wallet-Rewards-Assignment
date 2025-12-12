const axios = require('axios');

const BASE_URL = 'http://localhost:7778';
const TEST_USER_ID = 'user123';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runConcurrencyTest() {
  console.log('\nWallet & Rewards - Concurrency Test\n');
  
  try {
    // Test 1: Concurrent topup and reward
    console.log('Test 1: Concurrent topup ($50) and reward (30 coins)...');
    
    const topupPromise = axios.post(`${BASE_URL}/wallet/topup`, {
      userId: TEST_USER_ID,
      amountUSD: 50,
      idempotencyKey: 'topup-test-1',
    });
    
    const rewardPromise = axios.post(`${BASE_URL}/game/reward`, {
      userId: TEST_USER_ID,
      amountCoins: 30,
      rewardId: 'snake-game-reward-1',
      idempotencyKey: 'reward-test-1',
    });
    
    const [topupResult, rewardResult] = await Promise.all([topupPromise, rewardPromise]);
    
    console.log('Topup:', topupResult.data);
    console.log('Reward:', rewardResult.data);
    
    const walletResponse = await axios.get(`${BASE_URL}/wallet/${TEST_USER_ID}`);
    console.log('Wallet:', walletResponse.data);
    
    const expectedBalance = 50 + 30;
    const actualBalance = walletResponse.data.balance;
    
    if (actualBalance === expectedBalance) {
      console.log(`Test 1 PASSED: Balance = ${actualBalance} coins\n`);
    } else {
      console.log(`Test 1 FAILED: Expected ${expectedBalance}, got ${actualBalance}\n`);
    }
    
    await delay(500);
    
    // Test 2: Idempotency
    console.log('Test 2: Idempotency test with duplicate key...');
    
    const retryTopup = await axios.post(`${BASE_URL}/wallet/topup`, {
      userId: TEST_USER_ID,
      amountUSD: 50,
      idempotencyKey: 'topup-test-1',
    });
    
    console.log('Retry response:', retryTopup.data);
    
    const walletAfterRetry = await axios.get(`${BASE_URL}/wallet/${TEST_USER_ID}`);
    
    if (walletAfterRetry.data.balance === expectedBalance) {
      console.log(` Test 2 PASSED: Balance unchanged = ${walletAfterRetry.data.balance} coins\n`);
    } else {
      console.log(` Test 2 FAILED: Balance changed to ${walletAfterRetry.data.balance}\n`);
    }
    
    await delay(500);
    
    // Test 3: Multiple concurrent operations
    console.log('Test 3: 10 concurrent operations...');
    
    const operations = [
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: TEST_USER_ID,
        amountUSD: 10,
        idempotencyKey: 'topup-test-2',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: TEST_USER_ID,
        amountCoins: 5,
        rewardId: 'daily-bonus-1',
        idempotencyKey: 'reward-test-2',
      }),
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: TEST_USER_ID,
        amountUSD: 20,
        idempotencyKey: 'topup-test-3',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: TEST_USER_ID,
        amountCoins: 15,
        rewardId: 'achievement-1',
        idempotencyKey: 'reward-test-3',
      }),
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: TEST_USER_ID,
        amountUSD: 25,
        idempotencyKey: 'topup-test-4',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: TEST_USER_ID,
        amountCoins: 8,
        rewardId: 'streak-bonus',
        idempotencyKey: 'reward-test-4',
      }),
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: TEST_USER_ID,
        amountUSD: 15,
        idempotencyKey: 'topup-test-5',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: TEST_USER_ID,
        amountCoins: 12,
        rewardId: 'level-up',
        idempotencyKey: 'reward-test-5',
      }),
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: TEST_USER_ID,
        amountUSD: 30,
        idempotencyKey: 'topup-test-6',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: TEST_USER_ID,
        amountCoins: 20,
        rewardId: 'boss-defeat',
        idempotencyKey: 'reward-test-6',
      }),
    ];
    
    await Promise.all(operations);
    
    const finalWallet = await axios.get(`${BASE_URL}/wallet/${TEST_USER_ID}`);
    console.log('Final wallet:', finalWallet.data);
    
    const expectedFinalBalance = 80 + 100 + 60;
    
    if (finalWallet.data.balance === expectedFinalBalance) {
      console.log(`Test 3 PASSED: Balance = ${finalWallet.data.balance} coins\n`);
    } else {
      console.log(`Test 3 FAILED: Expected ${expectedFinalBalance}, got ${finalWallet.data.balance}\n`);
    }
    
    await delay(500);
    
    // Test 4: Multi-user
    console.log('Test 4: Multi-user concurrent operations...');
    
    const multiUserOps = [
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: 'user-alice',
        amountUSD: 100,
        idempotencyKey: 'alice-topup-1',
      }),
      axios.post(`${BASE_URL}/wallet/topup`, {
        userId: 'user-bob',
        amountUSD: 150,
        idempotencyKey: 'bob-topup-1',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: 'user-alice',
        amountCoins: 50,
        rewardId: 'alice-reward-1',
        idempotencyKey: 'alice-reward-1',
      }),
      axios.post(`${BASE_URL}/game/reward`, {
        userId: 'user-bob',
        amountCoins: 75,
        rewardId: 'bob-reward-1',
        idempotencyKey: 'bob-reward-1',
      }),
    ];
    
    await Promise.all(multiUserOps);
    
    const aliceWallet = await axios.get(`${BASE_URL}/wallet/user-alice`);
    const bobWallet = await axios.get(`${BASE_URL}/wallet/user-bob`);
    
    console.log('Alice:', aliceWallet.data);
    console.log('Bob:', bobWallet.data);
    
    if (aliceWallet.data.balance === 150 && bobWallet.data.balance === 225) {
      console.log('Test 4 PASSED: Multi-user isolation working\n');
    } else {
      console.log('Test 4 FAILED: User balances incorrect\n');
    }
    
    console.log(' All Tests Completed\n');
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

setTimeout(() => {
  runConcurrencyTest();
}, 2000);