// Contract ABI for ArbiDrop — auto-generated from Stylus export-abi
export const CONTRACT_ADDRESS =
  (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`) ||
  '0x0000000000000000000000000000000000000000';

export const SUBGRAPH_URL =
  process.env.NEXT_PUBLIC_SUBGRAPH_URL ||
  'https://api.studio.thegraph.com/query/YOUR_ID/arbidrop/version/latest';

export const BASE_URI = 'ipfs://QmPlaceholderCID/';

export const CONTRACT_ABI = [
  // ── Initialization ──────────────────────────────────────────────────────────
  { type: 'function', name: 'initialize', inputs: [], outputs: [], stateMutability: 'nonpayable' },

  // ── Admin ───────────────────────────────────────────────────────────────────
  {
    type: 'function', name: 'setStartTimestamp',
    inputs: [{ name: 'ts', type: 'uint256' }],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'addToAllowlist',
    inputs: [{ name: 'addr', type: 'address' }],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'removeFromAllowlist',
    inputs: [{ name: 'addr', type: 'address' }],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'withdraw',
    inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'setBaseUri',
    inputs: [{ name: 'uri', type: 'string' }],
    outputs: [], stateMutability: 'nonpayable',
  },

  // ── Mint ────────────────────────────────────────────────────────────────────
  {
    type: 'function', name: 'mint',
    inputs: [], outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'payable',
  },

  // ── Views ───────────────────────────────────────────────────────────────────
  { type: 'function', name: 'name',         inputs: [], outputs: [{ type: 'string' }],  stateMutability: 'view' },
  { type: 'function', name: 'symbol',       inputs: [], outputs: [{ type: 'string' }],  stateMutability: 'view' },
  { type: 'function', name: 'totalSupply',  inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'maxSupply',    inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'currentPhase', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'dropStartTime', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'secondsUntilNextPhase', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  {
    type: 'function', name: 'ownerOf',
    inputs: [{ name: 'token_id', type: 'uint256' }],
    outputs: [{ type: 'address' }], stateMutability: 'view',
  },
  {
    type: 'function', name: 'balanceOf',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ type: 'uint256' }], stateMutability: 'view',
  },
  {
    type: 'function', name: 'mintedBy',
    inputs: [{ name: 'addr', type: 'address' }],
    outputs: [{ type: 'uint256' }], stateMutability: 'view',
  },
  {
    type: 'function', name: 'isAllowlisted',
    inputs: [{ name: 'addr', type: 'address' }],
    outputs: [{ type: 'bool' }], stateMutability: 'view',
  },
  {
    type: 'function', name: 'tokenUri',
    inputs: [{ name: 'token_id', type: 'uint256' }],
    outputs: [{ type: 'string' }], stateMutability: 'view',
  },
  {
    type: 'function', name: 'tokenByIndex',
    inputs: [{ name: 'index', type: 'uint256' }],
    outputs: [{ type: 'uint256' }], stateMutability: 'view',
  },

  // ── Transfer / Approval ─────────────────────────────────────────────────────
  {
    type: 'function', name: 'transferFrom',
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'token_id', type: 'uint256' },
    ],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'approve',
    inputs: [{ name: 'to', type: 'address' }, { name: 'token_id', type: 'uint256' }],
    outputs: [], stateMutability: 'nonpayable',
  },
  {
    type: 'function', name: 'setApprovalForAll',
    inputs: [{ name: 'operator', type: 'address' }, { name: 'approved', type: 'bool' }],
    outputs: [], stateMutability: 'nonpayable',
  },

  // ── Events ──────────────────────────────────────────────────────────────────
  {
    type: 'event', name: 'Transfer',
    inputs: [
      { indexed: true, name: 'from', type: 'address' },
      { indexed: true, name: 'to', type: 'address' },
      { indexed: true, name: 'tokenId', type: 'uint256' },
    ],
  },
  {
    type: 'event', name: 'Mint',
    inputs: [
      { indexed: true, name: 'minter', type: 'address' },
      { indexed: true, name: 'tokenId', type: 'uint256' },
      { indexed: false, name: 'phase', type: 'uint256' },
    ],
  },
] as const;
