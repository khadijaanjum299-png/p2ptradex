// hardhat.config.js
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: true,
    },
  },
  networks: {
    // In-memory network for testing (uses built-in accounts automatically)
    hardhat: {
      chainId: 1337,
    },
    // Local development node (uses built-in accounts automatically)
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337,
      // REMOVE the accounts line entirely - Hardhat will use default accounts
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  gasReporter: {
    enabled: true,
    currency: "USD",
    outputFile: "gas-report.txt",
    noColors: true,
  },
};