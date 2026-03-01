.PHONY: all contract frontend indexer oracle clean

all: contract frontend indexer

# ── Contract ──────────────────────────────────────────────────────────────────
contract:
	cd packages/contract && cargo build --release

contract-check:
	cd packages/contract && cargo stylus check --endpoint https://sepolia-rollup.arbitrum.io/rpc

contract-deploy:
	cd packages/contract && bash deploy.sh

contract-export-abi:
	cd packages/contract && cargo run --features export-abi

contract-test:
	cd packages/contract && cargo test

# ── Frontend ──────────────────────────────────────────────────────────────────
frontend-install:
	cd packages/frontend && npm install

frontend-dev:
	cd packages/frontend && npm run dev

frontend-build:
	cd packages/frontend && npm run build

# ── Indexer ───────────────────────────────────────────────────────────────────
indexer-install:
	cd packages/indexer && npm install

indexer-codegen:
	cd packages/indexer && npm run codegen

indexer-build:
	cd packages/indexer && npm run build

indexer-deploy:
	cd packages/indexer && npm run deploy

# ── Oracle ────────────────────────────────────────────────────────────────────
oracle-install:
	cd packages/oracle && npm install

oracle-compile:
	cd packages/oracle && npm run compile

oracle-deploy:
	cd packages/oracle && npm run deploy

# ── Utilities ─────────────────────────────────────────────────────────────────
install: frontend-install indexer-install oracle-install

clean:
	cd packages/contract && cargo clean
	rm -rf packages/frontend/.next packages/indexer/build packages/oracle/artifacts
