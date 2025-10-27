"use client";

import { useEffect, useState, useRef } from "react";
import { Contract } from "ethers";
import { useWallet } from "./wallet/useWallet";
import { useFhevm } from "@/fhevm/useFhevm";
import { FHEAimTrainerABI } from "@/abi/FHEAimTrainerABI";
import { FHEAimTrainerAddresses } from "@/abi/FHEAimTrainerAddresses";

export interface GameResult {
  mode: number;
  score: number;
  hits: number;
  shots: number;
  avgReactionTime: number;
}

export interface PlayerStats {
  totalGames: bigint;
  totalScore: string;
  bestScore: string;
  totalHits: string;
  totalShots: string;
  isPublicViewAllowed: boolean;
}

export function useFHEAimTrainer() {
  const { signer, account, chainId, isConnected } = useWallet();
  const { instance: fhevmInstance } = useFhevm();
  const [contract, setContract] = useState<Contract | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Initialize contract
  useEffect(() => {
    if (signer && chainId) {
      const addressInfo = FHEAimTrainerAddresses[chainId.toString() as keyof typeof FHEAimTrainerAddresses];
      if (addressInfo) {
        const contractInstance = new Contract(
          addressInfo.address,
          FHEAimTrainerABI.abi,
          signer
        );
        setContract(contractInstance);
      }
    }
  }, [signer, chainId]);

  const submitGameResult = async (result: GameResult) => {
    if (!contract || !fhevmInstance || !account) {
      throw new Error("Contract, FHEVM instance, or account not available");
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const contractAddress = await contract.getAddress();

      // Create encrypted input
      const encryptedInput = fhevmInstance
        .createEncryptedInput(contractAddress, account)
        .add32(result.score)
        .add32(result.hits)
        .add32(result.shots)
        .add32(result.avgReactionTime);

      const encrypted = await encryptedInput.encrypt();

      // Submit to contract
      const tx = await contract.submitGameResult(
        result.mode,
        encrypted.handles[0],
        encrypted.handles[1],
        encrypted.handles[2],
        encrypted.handles[3],
        encrypted.inputProof
      );

      const receipt = await tx.wait();
      return receipt.hash;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPlayerStats = async (playerAddress?: string): Promise<PlayerStats> => {
    if (!contract) {
      throw new Error("Contract not available");
    }

    const address = playerAddress || account;
    if (!address) {
      throw new Error("No address provided");
    }

    const stats = await contract.getPlayerStats(address);
    return {
      totalGames: stats.totalGames,
      totalScore: stats.totalScore,
      bestScore: stats.bestScore,
      totalHits: stats.totalHits,
      totalShots: stats.totalShots,
      isPublicViewAllowed: stats.isPublicViewAllowed,
    };
  };

  const getGameHistory = async (playerAddress?: string) => {
    if (!contract) {
      throw new Error("Contract not available");
    }

    const address = playerAddress || account;
    if (!address) {
      throw new Error("No address provided");
    }

    const history = await contract.getPlayerGameHistory(address);
    return history;
  };

  const allowGameHistory = async (): Promise<void> => {
    if (!contract || !signer) {
      throw new Error("Contract or signer not available");
    }

    try {
      console.log("📝 Granting permission to decrypt game history...");
      // @ts-ignore - Type will be generated after deployment
      const tx = await contract.connect(signer).allowMyGameHistory();
      await tx.wait();
      console.log("✅ Permission granted");
    } catch (error) {
      console.error("Failed to grant permission:", error);
      throw error;
    }
  };

  const allowGameRecord = async (index: number): Promise<void> => {
    if (!contract || !signer) {
      throw new Error("Contract or signer not available");
    }

    try {
      console.log(`📝 Granting permission to decrypt record ${index}...`);
      // @ts-ignore - Type will be generated after deployment
      const tx = await contract.connect(signer).allowMyGameRecord(index);
      await tx.wait();
      console.log("✅ Permission granted");
    } catch (error) {
      console.error("Failed to grant permission:", error);
      throw error;
    }
  };

  const setPublicViewPermission = async (allowed: boolean) => {
    if (!contract) {
      throw new Error("Contract not available");
    }

    const tx = await contract.setPublicViewPermission(allowed);
    await tx.wait();
  };

  const getLeaderboardData = async () => {
    if (!contract) {
      throw new Error("Contract not available");
    }

    const data = await contract.getLeaderboardData();
    return {
      players: data[0],
      totalScores: data[1],
      bestScores: data[2],
      totalHits: data[3],
      totalShots: data[4],
      gamesPlayed: data[5],
      isPublic: data[6],
    };
  };

  // Persistent storage for decryption signatures
  const decryptionStorageRef = useRef<any>(null);

  const getDecryptionStorage = async () => {
    if (!decryptionStorageRef.current) {
      const { GenericStringInMemoryStorage } = await import("@/fhevm/GenericStringStorage");
      decryptionStorageRef.current = new GenericStringInMemoryStorage();
    }
    return decryptionStorageRef.current;
  };

  const decryptEuint = async (encryptedHandle: string): Promise<bigint | null> => {
    if (!fhevmInstance || !signer || !contract) {
      throw new Error("FHEVM instance, signer, or contract not available");
    }

    try {
      const contractAddress = await contract.getAddress();
      const { FhevmDecryptionSignature } = await import("@/fhevm/FhevmDecryptionSignature");
      const storage = await getDecryptionStorage();
      
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [contractAddress],
        signer,
        storage
      );

      if (!sig) {
        throw new Error("Failed to generate decryption signature");
      }

      const res = await fhevmInstance.userDecrypt(
        [{ handle: encryptedHandle, contractAddress }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      return res[encryptedHandle];
    } catch (error) {
      console.error("Decryption failed:", error);
      return null;
    }
  };

  // Batch decrypt multiple handles
  const decryptBatch = async (encryptedHandles: string[]): Promise<Record<string, bigint | null>> => {
    if (!fhevmInstance || !signer || !contract) {
      throw new Error("FHEVM instance, signer, or contract not available");
    }

    const results: Record<string, bigint | null> = {};
    
    try {
      const contractAddress = await contract.getAddress();
      const userAddress = await signer.getAddress();
      
      console.log("📍 Contract address:", contractAddress);
      console.log("👤 User address:", userAddress);
      console.log("🔓 Batch decrypting", encryptedHandles.length, "handles");
      
      const { FhevmDecryptionSignature } = await import("@/fhevm/FhevmDecryptionSignature");
      const storage = await getDecryptionStorage();
      
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [contractAddress],
        signer,
        storage
      );

      if (!sig) {
        throw new Error("Failed to generate decryption signature");
      }

      console.log("🔑 Signature contract addresses:", sig.contractAddresses);
      console.log("📝 Signature user address:", sig.userAddress);

      const handlesData = encryptedHandles.map(handle => ({
        handle,
        contractAddress
      }));

      console.log("🔍 Decrypting with handles:", handlesData.slice(0, 2)); // Show first 2 for debugging

      const res = await fhevmInstance.userDecrypt(
        handlesData,
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      // Map results
      for (const handle of encryptedHandles) {
        results[handle] = res[handle] || null;
      }

      console.log("✅ Batch decryption complete");
      return results;
    } catch (error) {
      console.error("Batch decryption failed:", error);
      // Return nulls for all handles
      for (const handle of encryptedHandles) {
        results[handle] = null;
      }
      return results;
    }
  };

  return {
    contract,
    isConnected,
    isSubmitting,
    error,
    submitGameResult,
    getPlayerStats,
    getGameHistory,
    allowGameHistory,
    allowGameRecord,
    setPublicViewPermission,
    getLeaderboardData,
    decryptEuint,
    decryptBatch,
  };
}

