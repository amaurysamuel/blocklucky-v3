import { ethers } from "hardhat";

async function main() {
  const ticketPrice = ethers.parseEther("0.01"); // 0.01 ETH
  const durationSec = 300; // 5 minutes

  const Factory = await ethers.getContractFactory("BlockLucky");
  const contract = await Factory.deploy(ticketPrice, durationSec);
  await contract.waitForDeployment();

  const addr = await contract.getAddress();
  console.log("BlockLucky deployed to:", addr);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
