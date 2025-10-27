import { Eip1193Provider, JsonRpcProvider } from "ethers";
import { RelayerSDKLoader } from "./loader";
import { MOCK_CHAINS } from "./constants";
import type { FhevmInstance, FhevmStatus, FhevmWindow } from "./types";

async function getChainId(providerOrUrl: Eip1193Provider | string): Promise<number> {
  if (typeof providerOrUrl === "string") {
    const provider = new JsonRpcProvider(providerOrUrl);
    const network = await provider.getNetwork();
    provider.destroy();
    return Number(network.chainId);
  }
  const chainIdHex = await providerOrUrl.request({ method: "eth_chainId" });
  return Number.parseInt(chainIdHex as string, 16);
}

async function checkFHEVMMetadata(rpcUrl: string): Promise<any> {
  const provider = new JsonRpcProvider(rpcUrl);
  try {
    const metadata = await provider.send("fhevm_relayer_metadata", []);
    return metadata;
  } catch {
    return null;
  } finally {
    provider.destroy();
  }
}

export async function createFhevmInstance(
  provider: Eip1193Provider | string,
  onStatusChange?: (status: FhevmStatus) => void
): Promise<FhevmInstance> {
  const notify = (status: FhevmStatus) => {
    if (onStatusChange) onStatusChange(status);
  };

  // Get chain ID
  const chainId = await getChainId(provider);
  const rpcUrl = typeof provider === "string" ? provider : MOCK_CHAINS[chainId];

  // Check if this is a mock chain
  const isMockChain = chainId === 31337;

  if (isMockChain && rpcUrl) {
    // Check for FHEVM metadata
    const metadata = await checkFHEVMMetadata(rpcUrl);

    if (metadata) {
      notify("creating");
      
      // Dynamic import to avoid including in production bundle
      const { MockFhevmInstance } = await import("@fhevm/mock-utils");
      const provider = new JsonRpcProvider(rpcUrl);
      const instance = await MockFhevmInstance.create(provider, provider, {
        aclContractAddress: metadata.ACLAddress,
        chainId,
        gatewayChainId: 55815,
        inputVerifierContractAddress: metadata.InputVerifierAddress,
        kmsContractAddress: metadata.KMSVerifierAddress,
        verifyingContractAddressDecryption: "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
        verifyingContractAddressInputVerification: "0x812b06e1CDCE800494b79fFE4f925A504a9A9810",
      });

      notify("ready");
      return instance as unknown as FhevmInstance;
    }
  }

  // Use real Relayer SDK
  notify("sdk-loading");
  
  const loader = new RelayerSDKLoader();
  await loader.load();
  
  notify("sdk-loaded");

  const sdk = loader.getSDK();
  if (!sdk) {
    throw new Error("Failed to load Relayer SDK");
  }

  if (!sdk.__initialized__) {
    notify("sdk-initializing");
    await sdk.initSDK();
    sdk.__initialized__ = true;
    notify("sdk-initialized");
  }

  notify("creating");

  const config = {
    ...sdk.SepoliaConfig,
    network: provider,
  };

  const instance = await sdk.createInstance(config);
  
  notify("ready");
  return instance;
}

export function isFhevmWindowLoaded(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as FhevmWindow;
  return "relayerSDK" in win;
}

