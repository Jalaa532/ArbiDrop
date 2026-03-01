import { ethers } from 'hardhat';

async function main() {
  // Get subscription ID from https://vrf.chain.link (Arbitrum Sepolia)
  const SUBSCRIPTION_ID = process.env.VRF_SUBSCRIPTION_ID
    ? BigInt(process.env.VRF_SUBSCRIPTION_ID)
    : 1n;

  console.log('Deploying ArbiDropVRF to Arbitrum Sepolia...');
  console.log('Using VRF subscriptionId:', SUBSCRIPTION_ID.toString());

  const factory = await ethers.getContractFactory('ArbiDropVRF');
  const vrf     = await factory.deploy(SUBSCRIPTION_ID);
  await vrf.waitForDeployment();

  const addr = await vrf.getAddress();
  console.log('\n✅ ArbiDropVRF deployed to:', addr);
  console.log('\nNext steps:');
  console.log('  1. Go to https://vrf.chain.link');
  console.log('  2. Open your subscription');
  console.log('  3. Add', addr, 'as a consumer');
  console.log('  4. Fund subscription with LINK');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
