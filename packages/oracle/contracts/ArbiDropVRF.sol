// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {VRFConsumerBaseV2Plus} from "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import {VRFV2PlusClient} from "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";

/**
 * @title ArbiDropVRF
 * @notice Reference Chainlink VRF v2.5 consumer for use alongside the ArbiDrop Stylus contract.
 *
 * Usage pattern (two-step mint with VRF):
 *   1. User calls requestMint() → VRF request is created, pending map stored.
 *   2. Chainlink fulfills fulfillRandomWords() → random word stored.
 *   3. Contract (or keeper) calls finalizeMint(requestId, minterAddress) →
 *      derives rand_idx and calls the Stylus contract with the resulting tokenId.
 *
 * NOTE: For the single-tx version in the Stylus contract, the block-timestamp
 * entropy is used instead. Swap to this two-step pattern for mainnet hardening.
 */
contract ArbiDropVRF is VRFConsumerBaseV2Plus {
    // ── VRF config ─────────────────────────────────────────────────────────────
    // Arbitrum Sepolia coordinator & key hash (500 gwei lane)
    address  public constant VRF_COORDINATOR = 0x5CE8D5A2BC84beb22a398CCA51996F7930313D61;
    bytes32  public constant KEY_HASH        = 0x1770bdc7eec7771f7ba4ffd640f34260d7f095b79c92d34a5b2551d6f6cfd2be;
    uint32   public constant CALLBACK_GAS    = 100_000;
    uint16   public constant CONFIRMATIONS   = 3;
    uint32   public constant NUM_WORDS       = 1;

    uint256 public immutable subscriptionId;

    // ── State ──────────────────────────────────────────────────────────────────
    struct PendingRequest {
        address minter;
        bool    fulfilled;
        uint256 randomWord;
    }

    mapping(uint256 => PendingRequest) public requests;
    uint256[] public requestIds;

    event RandomnessRequested(uint256 indexed requestId, address indexed minter);
    event RandomnessFulfilled(uint256 indexed requestId, uint256 randomWord);

    // ── Constructor ────────────────────────────────────────────────────────────
    constructor(uint256 _subscriptionId) VRFConsumerBaseV2Plus(VRF_COORDINATOR) {
        subscriptionId = _subscriptionId;
    }

    // ── Request ────────────────────────────────────────────────────────────────
    /**
     * @notice Called by the mint flow to request one random word for `minter`.
     */
    function requestRandomness(address minter) external returns (uint256 requestId) {
        requestId = s_vrfCoordinator.requestRandomWords(
            VRFV2PlusClient.RandomWordsRequest({
                keyHash:             KEY_HASH,
                subId:               subscriptionId,
                requestConfirmations: CONFIRMATIONS,
                callbackGasLimit:    CALLBACK_GAS,
                numWords:            NUM_WORDS,
                extraArgs: VRFV2PlusClient._argsToBytes(
                    VRFV2PlusClient.ExtraArgsV1({ nativePayment: false })
                )
            })
        );

        requests[requestId] = PendingRequest({ minter: minter, fulfilled: false, randomWord: 0 });
        requestIds.push(requestId);

        emit RandomnessRequested(requestId, minter);
    }

    // ── Callback ───────────────────────────────────────────────────────────────
    function fulfillRandomWords(uint256 requestId, uint256[] calldata randomWords)
        internal
        override
    {
        requests[requestId].randomWord = randomWords[0];
        requests[requestId].fulfilled  = true;
        emit RandomnessFulfilled(requestId, randomWords[0]);
    }

    // ── Derive pool index ──────────────────────────────────────────────────────
    /**
     * @notice Returns the pool index to use for the swap-pop selection given
     *         the fulfilled random word and current remaining pool size.
     */
    function getPoolIndex(uint256 requestId, uint256 poolSize)
        external
        view
        returns (uint256)
    {
        require(requests[requestId].fulfilled, "Not fulfilled yet");
        return requests[requestId].randomWord % poolSize;
    }
}
