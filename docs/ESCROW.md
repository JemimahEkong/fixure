# Base Sepolia booking escrow

[Contract on BaseScan](https://sepolia.basescan.org/address/0xA52b7dB82b9d8105B6E80E9f54db18C454d12782)
· [ABI](../contracts/FixureEscrow.abi.json) · [Deployment metadata](../contracts/base-sepolia.json)

## Local demo

Run `npm ci --legacy-peer-deps` and `npm run dev`. Use a browser wallet with
Base Sepolia (84532) and separate test accounts with gas for each participant.
Use a fresh browser profile for seeded bookings. Keep the same origin and browser
storage throughout. The demo uses mock Fixure accounts and real testnet transactions.

1. Sign in as `customer@fixure.test` with `FixureDemo1!`. On the customer dashboard
   choose Connect wallet, select booking bk-9 and link the customer wallet.
   If you already have older seed data, have the artisan send a quote on bk-3
   and the customer approve it, then use bk-3 instead.
2. Sign in as `artisan@fixure.test` using the same demo password in a second tab.
   Switch the wallet account to the artisan, connect and link the same booking.
   Wallet links are permanent for that booking. The arbitrator cannot participate.
3. Switch back to the customer wallet, reconnect and refresh escrow. Check both
   addresses before depositing 0.0001 test ETH. The artisan has seven days to start.
   Either party can refund before start. After starting, the artisan can concede
   the whole amount until a dispute is opened.
4. As the artisan, start the escrow job and submit work. As the customer, release
   the deposit. Reconnect on wallet changes and refresh after the other party acts.
   The recipient withdraws all available credits to their connected wallet.
5. To exercise arbitration instead of release, either participant can open an escrow
   dispute after start. Sign in as `admin@fixure.test` with the same demo password.
   Only the configured arbitrator wallet can allocate a disputed deposit.
   Enter the artisan amount in test ETH. The remainder goes to the customer.
   Each recipient withdraws separately. Settlements cannot be reversed.

## API mode

Apply migrations with `npm run db:migrate` against your configured Neon database,
including 002_test_escrow.sql. Migrations no longer seed an administrator by
default. To bootstrap one, set private FIXURE_ADMIN_EMAIL and FIXURE_ADMIN_PASSWORD
(16+ characters), run `npm run db:migrate -- --seed-admin` and remove those settings.
Rotate any previously seeded default credentials before enabling sign-in. Set NEXT_PUBLIC_AUTH_MODE and NEXT_PUBLIC_MARKETPLACE_MODE
to api, and NEXT_PUBLIC_API_BASE_URL to /api before building. Use verified accounts.
The assigned artisan and customer sign a per-booking wallet message on a confirmed
quote. POST /api/marketplace/bookings/{id}/escrow validates the signature against
the session role and stores the wallet once. Use ordinary EOA wallets for signing.
The UUID padded to 32 bytes identifies each API booking. Mock bookings receive
a separate random UUID when first linked.

Test escrow is optional. It tracks contract state separately from service progress,
fiat payments and support tickets. Updating a booking or a support ticket does
not transfer or release test ETH. Use the escrow panel before closing a job.
The fixed demonstration deposit is unrelated to NGN pricing. There is no automatic
release on inactivity. Preserve wallet access and booking references. The contract
has not been independently audited.
