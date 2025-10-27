import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { FHEAimTrainer, FHEAimTrainer__factory } from "../types";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = (await ethers.getContractFactory("FHEAimTrainer")) as FHEAimTrainer__factory;
  const contract = (await factory.deploy()) as FHEAimTrainer;
  const contractAddress = await contract.getAddress();

  return { contract, contractAddress };
}

describe("FHEAimTrainer", function () {
  let signers: Signers;
  let contract: FHEAimTrainer;
  let contractAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = { deployer: ethSigners[0], alice: ethSigners[1], bob: ethSigners[2] };
  });

  beforeEach(async function () {
    if (!fhevm.isMock) {
      console.warn(`This hardhat test suite cannot run on Sepolia Testnet`);
      this.skip();
    }

    ({ contract, contractAddress } = await deployFixture());
  });

  it("should deploy successfully", async function () {
    expect(await contract.getAddress()).to.be.properAddress;
    expect(await contract.getTotalPlayers()).to.equal(0);
  });

  it("should submit game result with encrypted data", async function () {
    const score = 150;
    const hits = 15;
    const shots = 20;
    const avgTime = 450;

    const input = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(score)
      .add32(hits)
      .add32(shots)
      .add32(avgTime)
      .encrypt();

    const tx = await contract.connect(signers.alice).submitGameResult(
      0,
      input.handles[0],
      input.handles[1],
      input.handles[2],
      input.handles[3],
      input.inputProof
    );

    await expect(tx)
      .to.emit(contract, "GameResultSubmitted");

    const stats = await contract.getPlayerStats(signers.alice.address);
    expect(stats.totalGames).to.equal(1);
    expect(await contract.getTotalPlayers()).to.equal(1);
  });

  it("should calculate cumulative stats correctly", async function () {
    const game1 = { score: 100, hits: 10, shots: 15, avgTime: 400 };
    const input1 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game1.score)
      .add32(game1.hits)
      .add32(game1.shots)
      .add32(game1.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      input1.handles[0],
      input1.handles[1],
      input1.handles[2],
      input1.handles[3],
      input1.inputProof
    );

    const game2 = { score: 150, hits: 20, shots: 25, avgTime: 350 };
    const input2 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game2.score)
      .add32(game2.hits)
      .add32(game2.shots)
      .add32(game2.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      input2.handles[0],
      input2.handles[1],
      input2.handles[2],
      input2.handles[3],
      input2.inputProof
    );

    const stats = await contract.getPlayerStats(signers.alice.address);
    expect(stats.totalGames).to.equal(2);

    const totalScore = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.totalScore,
      contractAddress,
      signers.alice
    );
    expect(totalScore).to.equal(game1.score + game2.score);

    const bestScore = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.bestScore,
      contractAddress,
      signers.alice
    );
    expect(bestScore).to.equal(Math.max(game1.score, game2.score));

    const totalHits = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.totalHits,
      contractAddress,
      signers.alice
    );
    expect(totalHits).to.equal(game1.hits + game2.hits);

    const totalShots = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.totalShots,
      contractAddress,
      signers.alice
    );
    expect(totalShots).to.equal(game1.shots + game2.shots);
  });

  it("should update best score correctly", async function () {
    const game1 = { score: 80, hits: 8, shots: 10, avgTime: 500 };
    const input1 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game1.score)
      .add32(game1.hits)
      .add32(game1.shots)
      .add32(game1.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      input1.handles[0],
      input1.handles[1],
      input1.handles[2],
      input1.handles[3],
      input1.inputProof
    );

    const game2 = { score: 200, hits: 20, shots: 22, avgTime: 300 };
    const input2 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game2.score)
      .add32(game2.hits)
      .add32(game2.shots)
      .add32(game2.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      1,
      input2.handles[0],
      input2.handles[1],
      input2.handles[2],
      input2.handles[3],
      input2.inputProof
    );

    const stats = await contract.getPlayerStats(signers.alice.address);
    const bestScore = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.bestScore,
      contractAddress,
      signers.alice
    );
    expect(bestScore).to.equal(game2.score);
  });

  it("should store game history correctly", async function () {
    const game1 = { score: 100, hits: 10, shots: 15, avgTime: 400 };
    const input1 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game1.score)
      .add32(game1.hits)
      .add32(game1.shots)
      .add32(game1.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      input1.handles[0],
      input1.handles[1],
      input1.handles[2],
      input1.handles[3],
      input1.inputProof
    );

    const game2 = { score: 150, hits: 15, shots: 20, avgTime: 350 };
    const input2 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game2.score)
      .add32(game2.hits)
      .add32(game2.shots)
      .add32(game2.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      1,
      input2.handles[0],
      input2.handles[1],
      input2.handles[2],
      input2.handles[3],
      input2.inputProof
    );

    const history = await contract.getPlayerGameHistory(signers.alice.address);
    expect(history.length).to.equal(2);
    expect(history[0].mode).to.equal(0);
    expect(history[1].mode).to.equal(1);
  });

  it("should handle multiple players", async function () {
    const aliceGame = { score: 100, hits: 10, shots: 15, avgTime: 400 };
    const aliceInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(aliceGame.score)
      .add32(aliceGame.hits)
      .add32(aliceGame.shots)
      .add32(aliceGame.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      aliceInput.handles[0],
      aliceInput.handles[1],
      aliceInput.handles[2],
      aliceInput.handles[3],
      aliceInput.inputProof
    );

    const bobGame = { score: 200, hits: 20, shots: 25, avgTime: 300 };
    const bobInput = await fhevm
      .createEncryptedInput(contractAddress, signers.bob.address)
      .add32(bobGame.score)
      .add32(bobGame.hits)
      .add32(bobGame.shots)
      .add32(bobGame.avgTime)
      .encrypt();

    await contract.connect(signers.bob).submitGameResult(
      0,
      bobInput.handles[0],
      bobInput.handles[1],
      bobInput.handles[2],
      bobInput.handles[3],
      bobInput.inputProof
    );

    expect(await contract.getTotalPlayers()).to.equal(2);
    const aliceStats = await contract.getPlayerStats(signers.alice.address);
    const bobStats = await contract.getPlayerStats(signers.bob.address);
    expect(aliceStats.totalGames).to.equal(1);
    expect(bobStats.totalGames).to.equal(1);
  });

  it("should set public view permission", async function () {
    const game = { score: 100, hits: 10, shots: 15, avgTime: 400 };
    const input = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(game.score)
      .add32(game.hits)
      .add32(game.shots)
      .add32(game.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      input.handles[0],
      input.handles[1],
      input.handles[2],
      input.handles[3],
      input.inputProof
    );

    const tx = await contract.connect(signers.alice).setPublicViewPermission(true);
    await expect(tx)
      .to.emit(contract, "PublicViewPermissionChanged")
      .withArgs(signers.alice.address, true);

    const stats = await contract.getPlayerStats(signers.alice.address);
    expect(stats.isPublicViewAllowed).to.be.true;
  });

  it("should return leaderboard data", async function () {
    const aliceGame = { score: 100, hits: 10, shots: 15, avgTime: 400 };
    const aliceInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(aliceGame.score)
      .add32(aliceGame.hits)
      .add32(aliceGame.shots)
      .add32(aliceGame.avgTime)
      .encrypt();

    await contract.connect(signers.alice).submitGameResult(
      0,
      aliceInput.handles[0],
      aliceInput.handles[1],
      aliceInput.handles[2],
      aliceInput.handles[3],
      aliceInput.inputProof
    );

    const bobGame = { score: 200, hits: 20, shots: 25, avgTime: 300 };
    const bobInput = await fhevm
      .createEncryptedInput(contractAddress, signers.bob.address)
      .add32(bobGame.score)
      .add32(bobGame.hits)
      .add32(bobGame.shots)
      .add32(bobGame.avgTime)
      .encrypt();

    await contract.connect(signers.bob).submitGameResult(
      0,
      bobInput.handles[0],
      bobInput.handles[1],
      bobInput.handles[2],
      bobInput.handles[3],
      bobInput.inputProof
    );

    const [players, totalScores, bestScores, totalHits, totalShots, gamesPlayed, isPublic] =
      await contract.getLeaderboardData();

    expect(players.length).to.equal(2);
    expect(players[0]).to.equal(signers.alice.address);
    expect(players[1]).to.equal(signers.bob.address);
    expect(gamesPlayed[0]).to.equal(1);
    expect(gamesPlayed[1]).to.equal(1);
    expect(isPublic[0]).to.be.false;
    expect(isPublic[1]).to.be.false;
  });
});
