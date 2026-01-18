import { ethers } from "hardhat";

/**
 * Deployment script for TodoList contract
 * Run with: npx hardhat run scripts/deploy.ts --network sepolia
 */
async function main() {
    console.log("🚀 Starting deployment...\n");

    // Get the deployer's signer
    const [deployer] = await ethers.getSigners();
    console.log("📝 Deploying contracts with account:", deployer.address);

    // Get the account balance
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

    // Deploy the TodoList contract
    console.log("📦 Deploying TodoList contract...");
    const TodoList = await ethers.getContractFactory("TodoList");
    const todoList = await TodoList.deploy();

    // Wait for deployment to complete
    await todoList.waitForDeployment();

    // Get the deployed contract address
    const contractAddress = await todoList.getAddress();
    console.log("✅ TodoList deployed to:", contractAddress);

    // Write address to file for frontend to use locally or for CI/CD
    const fs = require("fs");
    const path = require("path");
    const addressPath = path.join(__dirname, "../frontend/src/lib/deployed_address.json");
    fs.writeFileSync(addressPath, JSON.stringify({ address: contractAddress }, null, 2));
    console.log(`\n💾 Address saved to: ${addressPath}`);

    // Log verification command
    console.log("\n📋 To verify on Etherscan, run:");
    console.log(`npx hardhat verify --network sepolia ${contractAddress}`);

    // Log frontend configuration
    console.log("\n🔧 Update your frontend/.env.local with:");
    console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`);

    return contractAddress;
}

// Execute the deployment
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
