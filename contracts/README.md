# Fixure escrow

Standalone Solidity 0.8.30 contract for an EVM chain's native currency. No ERC-20
support, exchange rate, platform fee, upgrade mechanism or admin withdrawal.
This code has not been independently audited.

## Active deployment

Base Sepolia (chain ID 84532) · [`0xA52b7dB82b9d8105B6E80E9f54db18C454d12782`](https://sepolia.basescan.org/address/0xA52b7dB82b9d8105B6E80E9f54db18C454d12782)

The [dashboard integration](../docs/ESCROW.md) uses this deployment.
Deploy a new instance only if you need a separate contract.

## Deploy on a testnet

In Remix, open src/FixureEscrow.sol, select compiler 0.8.30, Paris EVM,
optimizer enabled with 200 runs. Select FixureEscrow and connect your wallet to
the intended testnet. Set transaction value to zero and supply the arbitrator
wallet address as the sole constructor argument (resolver). Check the network
and address before signing. Save the chain ID, deployment block, transaction
hash and contract address alongside FixureEscrow.abi.json.

Alternatively, from this directory with Foundry and an encrypted keystore
account named fixure-deployer, set RPC_URL and ARBITRATOR in your shell and run

```sh
forge test
forge create src/FixureEscrow.sol:FixureEscrow --rpc-url "$RPC_URL" --account fixure-deployer --broadcast --constructor-args "$ARBITRATOR"
```

Use an independent, available arbitrator such as a multisig able to call resolve.
This address is permanent. It cannot be a booking participant. Disputed funds
remain locked if the arbitrator is unavailable. There is no automatic payout.
Test the full flow with separate wallets and obtain a review before real deposits.

## Integration after deployment

1. Bind each account to a verified wallet. Encode the booking UUID as 16 bytes
   padded on the right with 16 zero bytes for bookingRef. Never include names,
   addresses or evidence on chain. References and transfers are public.
2. Confirm the quote is current. Agree on the native amount in smallest units
   and a dispatch deadline in Unix seconds. NGN prices require a separate
   conversion. The customer calls fund(bookingRef, artisan, startBy) with the
   exact agreed value. The contract does not authenticate off-chain quotes.
3. Read jobId(customer, bookingRef) or use the Funded event. Verify the chain,
   emitting contract, confirmed transaction, id, parties, amount, deadline
   and current jobs(id) state before dispatch. Store the chain, contract and
   id together. A customer cannot reuse a reference even after settlement.
4. The artisan calls start(id) before dispatch and waits for confirmation
   before work. This covers ARTISAN_ON_THE_WAY and IN_PROGRESS. Until start,
   either party can refund(id). Anyone can trigger the same customer refund
   at or after startBy if unstarted. The deadline does not end active jobs.
5. The artisan calls submit(id) when finished. The customer calls approve(id)
   to release funds. The artisan can voluntarily refund before settlement
   unless disputed. Either party can dispute(id) after start and before
   settlement, including when the other party stops responding.
6. Keep evidence off-chain. The arbitrator calls resolve(id, artisanAmount)
   for a disputed job. Zero refunds the customer, the full deposit pays the
   artisan, and intermediate amounts split the deposit. Settled is final.
   Later app complaints cannot reverse a payout.
7. Settled records credits. Each recipient calls withdraw(recipient) to move
   all their available credits to a wallet. Track Withdrawn separately.
   Reconcile confirmed events idempotently using chain, transaction hash and
   log index. Handle chain reorganizations before marking payments final.
