"use client";

import { useEffect, useState } from "react";
import type { EIP6963ProviderDetail, EIP6963AnnounceProviderEvent } from "./types";

export function useEip6963() {
  const [providers, setProviders] = useState<EIP6963ProviderDetail[]>([]);

  useEffect(() => {
    const discoveredProviders = new Map<string, EIP6963ProviderDetail>();

    function onAnnounceProvider(event: Event) {
      const providerEvent = event as EIP6963AnnounceProviderEvent;
      const { info, provider } = providerEvent.detail;
      
      if (!discoveredProviders.has(info.uuid)) {
        discoveredProviders.set(info.uuid, { info, provider });
        setProviders(Array.from(discoveredProviders.values()));
      }
    }

    window.addEventListener("eip6963:announceProvider", onAnnounceProvider);
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    return () => {
      window.removeEventListener("eip6963:announceProvider", onAnnounceProvider);
    };
  }, []);

  return providers;
}

