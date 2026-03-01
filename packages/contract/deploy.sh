#!/usr/bin/env bash
set -euo pipefail

# ── ArbiDrop deploy script ────────────────────────────────────────────────────
# Requires: cargo-stylus, cast (Foundry), .env with PRIVATE_KEY + RPC_URL

source .env 2>/dev/null || true

RPC_URL="${RPC_URL:?Set RPC_URL in .env}"
PRIVATE_KEY="${PRIVATE_KEY:?Set PRIVATE_KEY in .env}"

echo "==> Checking contract..."
cargo stylus check --endpoint "$RPC_URL"

echo "==> Deploying ArbiDrop..."
DEPLOY_OUTPUT=$(cargo stylus deploy \
  --private-key "$PRIVATE_KEY" \
  --max-fee-per-gas-gwei 0.022 \
  --endpoint "$RPC_URL" 2>&1)
DEPLOY_EXIT=$?
set -e

echo "$DEPLOY_OUTPUT"
if [ $DEPLOY_EXIT -ne 0 ]; then
  echo "Deploy failed (exit code $DEPLOY_EXIT)."
  exit $DEPLOY_EXIT
fi

CONTRACT_ADDR=$(echo "$DEPLOY_OUTPUT" | grep -oE '0x[a-fA-F0-9]{40}' | head -1)
echo "Contract deployed at: $CONTRACT_ADDR"
echo "$CONTRACT_ADDR" > deployed_address.txt

# ── Initialize the contract ────────────────────────────────────────────────────
echo "==> Estimating gas for initialize()..."
cast estimate "$CONTRACT_ADDR" "initialize()" --rpc-url "$RPC_URL"

echo "==> Calling initialize()..."
cast send "$CONTRACT_ADDR" "initialize()" \
  --private-key "$PRIVATE_KEY" \
  --rpc-url "$RPC_URL" 

# ── Add address to allowlist ──────────────────────────────────────────────────
ALLOWLIST_ADDR="0x...your address..."
echo "==> Adding $ALLOWLIST_ADDR to allowlist..."
cast send "$CONTRACT_ADDR" "addToAllowlist(address)" "$ALLOWLIST_ADDR" \
  --private-key "$PRIVATE_KEY" \
  --rpc-url "$RPC_URL"

# ── Set drop start timestamp (start immediately for testing) ──────────────────
START_TS=$(date +%s)
echo "==> Starting drop now ($START_TS)..."
cast send "$CONTRACT_ADDR" "setStartTimestamp(uint256)" "$START_TS" \
  --private-key "$PRIVATE_KEY" \
  --rpc-url "$RPC_URL"

echo ""
echo "✅ Done. Contract: $CONTRACT_ADDR"
echo "   Allowlist address added: $ALLOWLIST_ADDR"
echo "   Drop is now live (15 min allowlist phase, then 15 min public phase)."
