import { ethers, deployments, fhevm } from "hardhat";
import { FhevmType } from "@fhevm/hardhat-plugin";

async function main() {
  console.log("🧪 Testing game record decryption...\n");

  if (!fhevm.isMock) {
    console.error("❌ This script can only run on localhost with mock FHEVM");
    process.exit(1);
  }

  // Get contract
  const [player] = await ethers.getSigners();
  const FHEAimTrainerDeployment = await deployments.get("FHEAimTrainer");
  const contract = await ethers.getContractAt("FHEAimTrainer", FHEAimTrainerDeployment.address);

  console.log("📍 Contract address:", await contract.getAddress());
  console.log("👤 Player address:", player.address);
  console.log("");

  // Submit a test game result
  console.log("🎮 Submitting test game result...");
  const contractAddress = await contract.getAddress();
  
  const input = await fhevm
    .createEncryptedInput(contractAddress, player.address)
    .add32(100) // score
    .add32(10)  // hits
    .add32(12)  // shots
    .add32(500) // avgTime
    .encrypt();

  const tx = await contract.submitGameResult(
    0, // mode: Classic
    input.handles[0],
    input.handles[1],
    input.handles[2],
    input.handles[3],
    input.inputProof
  );
  await tx.wait();
  console.log("✅ Game result submitted\n");

  // Get game history
  console.log("📜 Fetching game history...");
  const history = await contract.getPlayerGameHistory(player.address);
  
  if (history.length === 0) {
    console.log("❌ No game records found!");
    return;
  }

  const record = history[history.length - 1];
  console.log("Game record found:");
  console.log("  Timestamp:", Number(record.timestamp));
  console.log("  Mode:", Number(record.mode));
  console.log("  Score (encrypted):", record.score.toString());
  console.log("  Hits (encrypted):", record.hits.toString());
  console.log("  Shots (encrypted):", record.shots.toString());
  console.log("  Avg Time (encrypted):", record.avgReactionTime.toString());
  console.log("");

  // Try to decrypt
  console.log("🔓 Attempting to decrypt game record...");
  try {
    const score = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      record.score,
      contractAddress,
      player
    );
    const hits = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      record.hits,
      contractAddress,
      player
    );
    const shots = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      record.shots,
      contractAddress,
      player
    );
    const avgTime = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      record.avgReactionTime,
      contractAddress,
      player
    );

    console.log("✅ Decryption successful!");
    console.log("  Score:", Number(score));
    console.log("  Hits:", Number(hits));
    console.log("  Shots:", Number(shots));
    console.log("  Avg Time:", Number(avgTime), "ms");
    console.log("");
    console.log("🎉 Test PASSED - Authorization working correctly!");
  } catch (error: any) {
    console.log("❌ Decryption failed!");
    console.log("Error:", error.message);
    console.log("");
    console.log("⚠️ Test FAILED - Authorization not working correctly");
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

