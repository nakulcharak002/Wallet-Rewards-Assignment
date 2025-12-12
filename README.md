# Wallet & Rewards System

## Run Instructions

1. **Install dependencies:**
   ```
   npm install
   ```
2. **Start the server:**
   ```
   npm start
   ```
3. **Run the concurrency test:**
   ```
   node test-client.js
   ```

## Explanation

To prevent race conditions (such as concurrent topup and reward requests for the same user), a per-user lock is implemented using an in-memory map. This ensures only one operation can modify a user's wallet at a time, so no updates are lost. Idempotency is enforced by storing each request's `idempotencyKey` and its response; if a duplicate request arrives, the stored response is returned, preventing double credits. Edge cases like retrying the same request or concurrent requests with the same key are safely handled. All data is kept in memory, so the system is fast and simple for testing.

## APIs

- `POST /wallet/topup` — Top up wallet with USD (converted 1:1 to coins)
- `POST /game/reward` — Credit reward coins to wallet
- `GET /wallet/:userId` — Get current balance and recent operations

## Note
- Do not use a repo name with "playkraft" in it for submission.
- All data is in-memory only (no database).
