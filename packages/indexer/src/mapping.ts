import { BigInt, Bytes, Address } from '@graphprotocol/graph-ts';
import {
  Transfer as TransferEvent,
  Mint as MintEvent,
} from '../generated/ArbiDrop/ArbiDrop';
import {
  Collection,
  Token,
  Account,
  Transfer,
  MintEvent as MintEventEntity,
} from '../generated/schema';

const ZERO_ADDRESS = Address.fromString('0x0000000000000000000000000000000000000000');

// ── Helpers ────────────────────────────────────────────────────────────────────

function getOrCreateAccount(address: Address): Account {
  let account = Account.load(address);
  if (account == null) {
    account = new Account(address);
    account.mintCount = BigInt.zero();
    account.save();
  }
  return account;
}

function getOrCreateCollection(address: Address): Collection {
  let collection = Collection.load(address);
  if (collection == null) {
    collection = new Collection(address);
    collection.name = 'ArbiDrop';
    collection.symbol = 'ARBD';
    collection.totalMinted = BigInt.zero();
    collection.uniqueOwners = BigInt.zero();
    collection.save();
  }
  return collection;
}

function tokenEntityId(collectionAddress: Address, tokenId: BigInt): string {
  return collectionAddress.toHexString() + '-' + tokenId.toString();
}

// ── Transfer handler ───────────────────────────────────────────────────────────

export function handleTransfer(event: TransferEvent): void {
  const collection = getOrCreateCollection(event.address);
  const from = getOrCreateAccount(event.params.from);
  const to   = getOrCreateAccount(event.params.to);

  const tokenId = event.params.tokenId;
  const tId     = tokenEntityId(event.address, tokenId);
  let token     = Token.load(tId);

  // ── Mint (from == zero address) ──
  if (event.params.from.equals(ZERO_ADDRESS)) {
    token = new Token(tId);
    token.tokenId    = tokenId;
    token.collection = collection.id;
    token.owner      = to.id;
    token.mintedAt   = event.block.timestamp;
    token.phase      = BigInt.zero(); // updated via Mint event handler below
    token.save();

    collection.totalMinted = collection.totalMinted.plus(BigInt.fromI32(1));
    collection.save();
  } else if (token != null) {
    // Normal transfer
    token.owner = to.id;
    token.save();
  }

  // Transfer record
  const transferId = event.transaction.hash.concatI32(event.logIndex.toI32());
  const transfer   = new Transfer(transferId);
  transfer.token            = tId;
  transfer.from             = from.id;
  transfer.to               = to.id;
  transfer.blockNumber      = event.block.number;
  transfer.blockTimestamp   = event.block.timestamp;
  transfer.transactionHash  = event.transaction.hash;
  transfer.save();
}

// ── Mint event handler — sets phase on token & increments leaderboard counter ──

export function handleMint(event: MintEvent): void {
  const minter  = getOrCreateAccount(event.params.minter);
  const tokenId = event.params.tokenId;
  const phase   = event.params.phase;

  // Update phase on the Token entity (created in handleTransfer)
  const tId  = tokenEntityId(event.address, tokenId);
  const token = Token.load(tId);
  if (token != null) {
    token.phase = phase;
    token.save();
  }

  // Leaderboard: increment minter's count
  minter.mintCount = minter.mintCount.plus(BigInt.fromI32(1));
  minter.save();

  // Persist MintEvent entity
  const mintId  = event.transaction.hash.concatI32(event.logIndex.toI32());
  const mintEnt = new MintEventEntity(mintId);
  mintEnt.minter           = minter.id;
  mintEnt.tokenId          = tokenId;
  mintEnt.phase            = phase;
  mintEnt.blockNumber      = event.block.number;
  mintEnt.blockTimestamp   = event.block.timestamp;
  mintEnt.transactionHash  = event.transaction.hash;
  mintEnt.save();
}
