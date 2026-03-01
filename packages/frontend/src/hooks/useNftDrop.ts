'use client';

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, parseGwei } from 'viem';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';

// ── Read hooks ────────────────────────────────────────────────────────────────

export function useTotalMinted() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalSupply',
    query: { refetchInterval: 10_000 },
  });
}

export function useMaxSupply() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'maxSupply',
  });
}

export function useCurrentPhase() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'currentPhase',
    query: { refetchInterval: 15_000 },
  });
}

export function useDropStartTime() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'dropStartTime',
  });
}

export function useSecondsUntilNextPhase() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'secondsUntilNextPhase',
    query: { refetchInterval: 5_000 },
  });
}

export function useIsAllowlisted(address?: `0x${string}`) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'isAllowlisted',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });
}

export function useMintedBy(address?: `0x${string}`) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'mintedBy',
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 10_000 },
  });
}

// ── Write hook ────────────────────────────────────────────────────────────────

export function useMint(phase: number | undefined) {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, data: receipt } =
    useWaitForTransactionReceipt({ hash });

  const mint = () => {
    const value = parseEther('0.000001');
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'mint',
      value,
      // Cap gas so a failed estimation never shows an astronomical fee.
      // Stylus mint with storage writes needs ~300k; 500k is a safe ceiling.
      gas: 2500_000n,
      // Buffer above Arbitrum's baseFee so a small tick between estimation
      // and submission doesn't invalidate the tx.
      maxFeePerGas: parseGwei('0.2'),
      maxPriorityFeePerGas: parseGwei('0.002'),
    });
  };

  return { mint, hash, isPending, isConfirming, isSuccess, error, reset, receipt };
}
