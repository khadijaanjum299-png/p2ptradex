const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying P2PTradeX with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  const P2PTradeX = await ethers.getContractFactory("P2PTradeX");

  // Fee recipient is the deployer for local testing
  const p2pTradeX = await P2PTradeX.deploy(deployer.address);
  await p2pTradeX.deployed();

  console.log("P2PTradeX deployed to:", p2pTradeX.address);
  console.log("Transaction hash:", p2pTradeX.deployTransaction.hash);

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    contractAddress: p2pTradeX.address,
    deployer: deployer.address,
    network: network.name,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
