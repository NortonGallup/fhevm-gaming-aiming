import { SDK_CDN_URL } from "./constants";
import type { FhevmWindow, RelayerSDK } from "./types";

export class RelayerSDKLoader {
  private loaded = false;

  async load(): Promise<void> {
    if (typeof window === "undefined") {
      throw new Error("RelayerSDKLoader can only be used in the browser");
    }

    if (this.isLoaded()) {
      return;
    }

    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector(`script[src="${SDK_CDN_URL}"]`);
      
      if (existingScript) {
        if (this.isLoaded()) {
          resolve();
          return;
        }
      }

      const script = document.createElement("script");
      script.src = SDK_CDN_URL;
      script.type = "text/javascript";
      script.async = true;

      script.onload = () => {
        if (!this.isLoaded()) {
          reject(new Error("Failed to load Relayer SDK"));
          return;
        }
        this.loaded = true;
        resolve();
      };

      script.onerror = () => {
        reject(new Error(`Failed to load Relayer SDK from ${SDK_CDN_URL}`));
      };

      document.head.appendChild(script);
    });
  }

  isLoaded(): boolean {
    if (typeof window === "undefined") return false;
    const win = window as unknown as FhevmWindow;
    return "relayerSDK" in win && typeof win.relayerSDK === "object";
  }

  getSDK(): RelayerSDK | null {
    if (!this.isLoaded()) return null;
    return (window as unknown as FhevmWindow).relayerSDK;
  }
}

