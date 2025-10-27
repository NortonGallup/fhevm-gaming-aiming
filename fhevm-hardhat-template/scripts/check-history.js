const { ethers } = require("hardhat");

async function main() {
  const contract = await ethers.getContractAt("FHEAimTrainer", "0x5f923FB956d0E7550D3fE836988edC9d32D07e67");
  const playerAddress = "0x84caCcbde1B2fa965B44B6F2F12F7402fBEEfCCC";
  
  console.log("📍 Contract address:", await contract.getAddress());
  console.log("👤 Player address:", playerAddress);
  console.log("");
  
  const count = await contract.getPlayerGameCount(playerAddress);
  console.log("🎮 Game count:", count.toString());
  
  if (count > 0n) {
    const history = await contract.getPlayerGameHistory(playerAddress);
    console.log("\n✅ Game records found:", history.length);
    for (let i = 0; i < history.length; i++) {
      console.log(`\n📝 Record ${i}:`);
      console.log("  Timestamp:", new Date(Number(history[i].timestamp) * 1000).toLocaleString());
      console.log("  Mode:", history[i].mode === 0 ? "Classic" : "Combo");
      console.log("  Score (encrypted handle):", history[i].score.toString());
      console.log("  Hits (encrypted handle):", history[i].hits.toString());
      console.log("  Shots (encrypted handle):", history[i].shots.toString());
      console.log("  Avg Time (encrypted handle):", history[i].avgReactionTime.toString());
    }
  } else {
    console.log("\n⚠️  No game records found for this address!");
    console.log("\nPlease:");
    console.log("1. Go to /playground");
    console.log("2. Play a game");
    console.log("3. Submit the score");
    console.log("4. Check the transaction is confirmed");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

