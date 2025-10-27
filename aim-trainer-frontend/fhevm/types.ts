import { Eip1193Provider } from "ethers";

export interface FhevmInstance {
  createEncryptedInput(contractAddress: string, userAddress: string): EncryptedInputBuilder;
  getPublicKey(): string;
  getPublicParams(length: number): string;
  userDecrypt(
    handles: Array<{ handle: string; contractAddress: string }>,
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ): Promise<Record<string, bigint>>;
}

export interface EncryptedInputBuilder {
  add32(value: number): EncryptedInputBuilder;
  add64(value: bigint): EncryptedInputBuilder;
  addBool(value: boolean): EncryptedInputBuilder;
  addAddress(value: string): EncryptedInputBuilder;
  encrypt(): Promise<{ handles: string[]; inputProof: string }>;
}

export interface FhevmConfig {
  network: Eip1193Provider | string;
  aclContractAddress: string;
  publicKey?: string;
  publicParams?: string;
}

export interface RelayerSDK {
  initSDK(options?: Record<string, unknown>): Promise<boolean>;
  createInstance(config: FhevmConfig): Promise<FhevmInstance>;
  SepoliaConfig: {
    aclContractAddress: string;
    executorContractAddress: string;
    kmsVerifierContractAddress: string;
  };
  __initialized__?: boolean;
}

export interface FhevmWindow extends Window {
  relayerSDK: RelayerSDK;
}

export type FhevmStatus =
  | "idle"
  | "sdk-loading"
  | "sdk-loaded"
  | "sdk-initializing"
  | "sdk-initialized"
  | "creating"
  | "ready"
  | "error";

