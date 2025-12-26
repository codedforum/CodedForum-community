const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying CodedForum Token...");

  const CodedForumToken = await hre.ethers.getContractFactory("CodedForumToken");
  const token = await CodedForumToken.deploy();

  await token.waitForDeployment();

  const address = await token.getAddress();

  console.log("✅ CodedForum Token deployed to:", address);
  console.log("📝 Save this address in your .env file as CONTRACT_ADDRESS");

  // Get token details
  const name = await token.name();
  const symbol = await token.symbol();
  const totalSupply = await token.totalSupply();

  console.log("\n📊 Token Details:");
  console.log("Name:", name);
  console.log("Symbol:", symbol);
  console.log("Total Supply:", hre.ethers.formatEther(totalSupply), symbol);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
