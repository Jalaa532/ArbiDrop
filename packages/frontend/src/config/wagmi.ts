import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { arbitrumSepolia, arbitrum } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'ArbiDrop — Limited NFT Drop',
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_ID || 'demo',
  chains: [arbitrumSepolia, arbitrum],
  ssr: true,
});
